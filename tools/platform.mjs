import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

export const platformMatrixPath = 'docs/platform/模块对照实施表.md'
export const publicPlatformModulesPath = 'contracts/reference/salesforce/platform-modules.json'
export const referenceOnlyPlatformModules = new Set([
  'SOAP API', 'GraphQL API', 'SOQL', 'SOSL', 'Workflow Rules', 'Composite Graph', 'SelfServiceUser'
])

const statuses = new Map([
  ['确认放弃', 'abandoned'],
  ['已开发', 'implemented'],
  ['待开发', 'pending']
])
const knownStatuses = new Set(statuses.values())

// 只读取 Salesforce 分组下的实施表。遇到列或状态错误时阻止发布，避免静默漏项。
export function parsePlatformModuleTable(markdown) {
  const rows = []
  let group
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      group = /^## \[(.+?)\]\(/.exec(line)?.[1]
      continue
    }
    if (!group || !line.startsWith('|') || line.startsWith('|---') || line.startsWith('| Salesforce 模块 |')) continue
    const columns = line.split('|').slice(1, -1).map(s => s.trim())
    const [name, label, alignment, tagCell, references, description] = columns
    const status = statuses.get(label)
    assert(columns.length === 6 && columns.every(Boolean) && status, '请核对模块对照实施表 ' + line)
    const tag = tagCell === '—' ? undefined : tagCell.replaceAll('`', '')
    rows.push({ group, name, status, tag, alignment, references, description })
  }
  return rows
}

export function platformModules(rows, api) {
  const modules = new Map()
  const tags = new Map()
  for (const row of rows) {
    const { name, status, tag } = row
    assert(name && knownStatuses.has(status), '模块名称或状态无效')
    assert(!modules.has(name), '重复模块 ' + name)
    modules.set(name, row)
    if (tag) {
      assert(!tags.has(tag) && status !== 'abandoned', '公开资源组重复或已放弃 ' + tag)
      tags.set(tag, row)
    }
  }
  assert(modules.size, '缺少 Salesforce 模块对照实施表')
  assert.deepEqual(new Set(tags.keys()), new Set(api.tags.map(t => t.name)), '请核对实施表和 OpenAPI 标签')
  for (const paths of [api.paths, api['x-salesforce-path-variants'] ?? {}]) {
    for (const item of Object.values(paths)) {
      for (const op of Object.values(item)) {
        if (!op.operationId) continue
        const status = op['x-kindo-status']
        assert(['pending', 'implemented'].includes(status), '公开契约状态错误 ' + op.operationId)
        for (const tag of op.tags) {
          assert(tags.has(tag), '缺少模块 ' + tag)
          assert(status === 'implemented' || tags.get(tag).status === 'pending', '已开发模块含待开发操作 ' + op.operationId)
        }
      }
    }
  }
  return modules
}

export function loadPlatformModules(api) {
  const matrix = new URL('../' + platformMatrixPath, import.meta.url)
  const rows = existsSync(matrix)
    ? parsePlatformModuleTable(readFileSync(matrix, 'utf8'))
    : JSON.parse(readFileSync(new URL('../' + publicPlatformModulesPath, import.meta.url), 'utf8'))
  return platformModules(rows, api)
}

// 只向开发者站传递公开字段，连同没有可见模块的分组一起过滤。
export function developerGroups(modules) {
  const visible = [...modules.values()].filter(row => row.status !== 'abandoned')
  return Object.entries(Object.groupBy(visible, row => row.group)).map(([group, rows]) => ({
    group,
    modules: rows.map(({ name, status, description }) => ({ name, status, description }))
  }))
}
