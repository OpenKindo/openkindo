import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parsePlatformModuleTable, platformMatrixPath, publicPlatformModulesPath, referenceOnlyPlatformModules } from './platform.mjs'

const source = fileURLToPath(new URL('../', import.meta.url))
const env = { ...process.env }
for (const key of ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES']) {
  delete env[key]
}

function command(program, args, cwd, { capture = false, allowFailure = false } = {}) {
  const result = spawnSync(program, args, {
    cwd, env, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit'
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    if (allowFailure) return null
    throw new Error(result.stderr?.trim() || `${program} ${args[0]} 失败（${result.status ?? result.signal}）`)
  }
  return result.stdout ?? ''
}

function git(cwd, ...args) {
  return command('git', ['-c', 'core.autocrlf=input', ...args], cwd, { capture: true })
}

function isPrivatePath(path) {
  const [directory] = path.split('/')
  return ['.agents', 'docs'].includes(directory.toLowerCase())
}

function prepareSnapshot(cwd, ref) {
  const archive = join(dirname(cwd), 'snapshot.tar')
  git(source, 'archive', '--format=tar', '--output=' + archive, ref, '--', '.', ':(top,icase,exclude).agents', ':(top,icase,exclude)docs')
  const files = command('tar', ['-tf', archive], cwd, { capture: true }).trimEnd().split(/\r?\n/)
  for (const path of files) {
    if (isPrivatePath(path)) throw new Error(`快照包含私有目录 ${path}`)
    const filename = posix.basename(path).toLowerCase()
    const envFile = /^\.env(?:\.|$)/.test(filename) && !/\.(?:example|sample|template)$/.test(filename)
    if (envFile || /\.(?:key|p12|pfx)$/.test(filename)) throw new Error(`快照包含凭据文件 ${path}`)
  }
  command('tar', ['-xf', archive], cwd)

  const matrix = git(source, 'show', `${ref}:${platformMatrixPath}`)
  const rows = parsePlatformModuleTable(matrix)
    .filter(({ name, status }) => status !== 'abandoned' || referenceOnlyPlatformModules.has(name))
    .map(({ name, status, group, tag, description }) => (
      status === 'abandoned' ? { name, status } : { name, status, group, tag, description }
    ))
  writeFileSync(join(cwd, publicPlatformModulesPath), JSON.stringify(rows, null, 2) + '\n', 'utf8')

  for (const file of files.filter(path => path.endsWith('.md'))) {
    const path = join(cwd, file)
    const content = readFileSync(path, 'utf8')
    const publicContent = content.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (link, label, url) => {
      if (/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url)) return link
      const target = posix.join(posix.dirname(file), url.split(/[?#]/)[0])
      return isPrivatePath(target) ? label : link
    })
    if (publicContent !== content) writeFileSync(path, publicContent, 'utf8')
  }

  git(cwd, 'init', '--quiet', '--initial-branch=main')
  git(cwd, 'add', '--all', '--force')
  return git(cwd, 'write-tree').trim()
}

function checkRepository(repository) {
  let repo
  try {
    repo = JSON.parse(command('gh', ['api', '--hostname', 'github.com', `repos/${repository}`], source, { capture: true }))
  } catch (error) {
    if (error.message.includes('HTTP 404')) {
      throw new Error(`GitHub 找不到仓库 ${repository}（HTTP 404）。请使用 GitHub 仓库地址中的 OWNER/REPO，确认仓库已创建，且当前账号有访问权限。`, { cause: error })
    }
    throw new Error(`无法检查 GitHub 仓库 ${repository}\n${error.message}`, { cause: error })
  }
  if (repo.full_name?.toLowerCase() !== repository.toLowerCase() || repo.visibility !== 'public' || repo.permissions?.push === false) {
    throw new Error(`请确认 ${repository} 是你有写入权限的 GitHub 公共仓库`)
  }
  return repo
}

function publish(cwd, repo, version, tree) {
  const branch = `refs/heads/${repo.default_branch || 'main'}`
  const tag = `refs/tags/${version}`
  git(cwd, 'check-ref-format', branch)
  git(cwd, 'remote', 'add', 'origin', `https://github.com/${repo.full_name}.git`)
  const refs = new Map(git(cwd, 'ls-remote', '--refs', 'origin', branch, tag).trim().split(/\r?\n/)
    .filter(Boolean).map(line => line.split('\t').reverse()))

  if (refs.has(tag)) {
    git(cwd, 'fetch', '--quiet', '--no-tags', 'origin', tag)
    if (git(cwd, 'rev-parse', 'FETCH_HEAD^{tree}').trim() !== tree) {
      throw new Error(`GitHub 标签 ${version} 已存在，内容有差异。请使用新版本号。`)
    }
  } else {
    if (refs.has(branch)) {
      git(cwd, 'fetch', '--quiet', '--no-tags', 'origin', branch)
      git(cwd, 'reset', '--soft', 'FETCH_HEAD')
    }
    git(cwd, 'commit', '--quiet', '--allow-empty', '-m', `发布 OpenKindo ${version}`)
    git(cwd, 'tag', version)
    command('git', ['push', '--atomic', 'origin', `HEAD:${branch}`, `${tag}:${tag}`], cwd)
  }

  const releaseArgs = ['--repo', `github.com/${repo.full_name}`]
  if (refs.has(tag)) {
    const release = command('gh', ['release', 'view', version, ...releaseArgs, '--json', 'url', '--jq', '.url'], cwd,
      { capture: true, allowFailure: true })
    if (release) {
      console.log(release.trim())
      return
    }
  }
  const create = ['release', 'create', version, ...releaseArgs, '--verify-tag', '--title', version, '--notes', `OpenKindo ${version} 源码快照。`]
  if (version.includes('-')) create.push('--prerelease')
  try {
    const url = command('gh', create, cwd, { capture: true })
    console.log(url.trim())
  } catch (error) {
    throw new Error(`GitHub 已有 ${repo.full_name} 的标签 ${version}，创建 Release 失败。请检查当前账号的仓库写入权限后，使用相同源码和版本号重试。\n${error.message}`, { cause: error })
  }
}

function main() {
  const args = process.argv.slice(2)
  const [repository, version, option] = args
  if (!/^[\w-]+\/[\w.-]+$/.test(repository ?? '') || !/^v\d+\.\d+\.\d+(?:-[A-Za-z\d]+(?:[.-][A-Za-z\d]+)*)?$/.test(version ?? '') ||
      args.length > 3 || (option && option !== '--dry-run')) {
    throw new Error('用法：pnpm publish:github OWNER/REPO v1.0.0 [--dry-run]')
  }
  const pnpm = process.env.npm_execpath
  if (!pnpm) throw new Error('请使用 pnpm publish:github 运行脚本')
  const dryRun = option === '--dry-run'
  const repo = dryRun ? null : checkRepository(repository)
  const ref = git(source, 'rev-parse', 'HEAD').trim()
  const cwd = mkdtempSync(join(tmpdir(), 'openkindo-github-'))
  // 压缩包放在独立子目录，避免进入公开仓库的索引。
  const snapshot = join(cwd, 'source')
  try {
    mkdirSync(snapshot)
    console.log(`准备公开快照 ${repository} ${version}，来源 ${ref.slice(0, 12)}`)
    const tree = prepareSnapshot(snapshot, ref)
    command(process.execPath, [pnpm, 'install', '--frozen-lockfile'], snapshot)
    command(process.execPath, [pnpm, 'verify'], snapshot)
    const changed = git(snapshot, 'diff', '--name-only').trim()
    if (changed) {
      throw new Error(`验证更新了受跟踪的文件，请在源仓库生成并提交产物后再发布。\n${changed}`)
    }

    if (dryRun) {
      console.log(git(snapshot, 'ls-files').trim())
      console.log('快照验证通过，未上传 GitHub。')
    } else {
      publish(snapshot, repo, version, tree)
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 3 })
  }
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
