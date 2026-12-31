// 仅由维护者离线刷新参考快照，输入文件与版本见 contracts/reference/salesforce/README.md。
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const source = 'target/sf/'
const target = 'contracts/reference/salesforce/snapshot/'
const read = file => readFileSync(source + file, 'utf8')
const extract = (archive, file) => execFileSync(process.platform === 'win32' ? 'tar.exe' : 'bsdtar',
  ['-xOf', source + archive, file], { encoding: 'utf8' })
const write = (file, text) => writeFileSync(target + file, text.trimEnd() + '\n')
const rows = (file, entries) => write(file, entries.map(row => JSON.stringify(row)).join('\n'))

// 只保留结构。过滤动态键，数组仅观察首项，不复制样例值、脚本、环境和凭据。
function shape(value, depth = 0) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return value.length && depth < 4 ? [shape(value[0], depth + 1)] : 'array'
  if (typeof value !== 'object') return typeof value
  if (depth >= 4) return 'object'
  return Object.fromEntries(Object.entries(value)
    .filter(([k]) => /^[a-zA-Z_][a-zA-Z_0-9.-]{0,79}$/.test(k) && !/^(?=.*\d)[a-zA-Z0-9]{15}(?:[a-zA-Z0-9]{3})?$/.test(k))
    .map(([k, v]) => [k, shape(v, depth + 1)]))
}

function parseBody(text) {
  if (!text?.trim()) return null
  try { return shape(JSON.parse(text)) }
  catch { return text.trimStart().startsWith('<') ? 'xml' : 'unparsed' }
}

function requests(items, parent = '') {
  return items.flatMap(item => {
    const name = parent + item.name
    if (item.item) return requests(item.item, name + '/')
    const { url, method, header, body } = item.request
    const [raw, query] = (url.raw ?? url).trim().split('?')
    const path = raw.replace(/^\{\{(?:_endpoint|url)\}\}(\{\{site\}\})?/, '')
      .replace(/\{\{(\w+)\}\}|:(\w+)/g, (_, a, b) => '{' + (a || b) + '}')
      .replace(/\/068\w{15}\/VersionData/, '/{ContentVersionId}/VersionData')
    if (/^\/services\/soap(?:\/|$)/i.test(path)) return []
    const entry = { name, id: item.id, method, path }
    if (query) entry.query = query.split('&').filter(Boolean).map(pair => pair.split('=')[0].trim())
    const keys = values => values.filter(v => !v.disabled).map(v => v.key)
    if (header?.length) entry.headers = keys(header).filter(key => key.toLowerCase() !== 'soapaction')
    switch (body?.mode) {
      case 'urlencoded':
      case 'formdata': entry[body.mode] = keys(body[body.mode]); break
      case 'graphql': entry.graphql = body.graphql.query.split('{')[0].trim(); break
      case 'file': entry.body = 'file'; break
      case 'raw': if (body.raw) entry.body = parseBody(body.raw)
    }
    entry.responses = item.response.map(r => ({ code: r.code ?? null, body: parseBody(r.body) }))
    return entry
  })
}

const collection = JSON.parse(read('postman.json'))
assert.equal(collection.info._postman_id, '67cb9baa-e0da-4986-957e-88d8734647e2')
const samples = requests(collection.item)
assert.equal(new Set(samples.map(s => s.id)).size, samples.length)

const schema = extract('jsforce.tgz', 'package/lib/types/standard-schema.d.ts')
const objects = Array.from(schema.matchAll(/type Fields\$(\w+) = \{([\s\S]*?)\};/g), ([, name, block]) => ({
  name, fields: Object.fromEntries(Array.from(block.matchAll(/(\w+): ([^;]+);/g), m => [m[1], m[2]])),
}))
assert.deepEqual([samples.length, objects.length], [416, 474], '上游范围变化，请检查提取结果和版本')
rows('postman.jsonl', samples)
rows('objects.jsonl', objects)
write('jsforce.LICENSE', extract('jsforce.tgz', 'package/LICENSE'))
for (const file of ['pub.proto', 'pub.LICENSE', 'post.LICENSE']) {
  write(file, read(file).split(/\r?\n/).map(line => line.trimEnd()).join('\n'))
}
const files = ['postman.json', 'jsforce.tgz', 'pub.proto']
write('sha256.txt', files.map(f => createHash('sha256').update(readFileSync(source + f)).digest('hex') + '  ' + f).join('\n'))
