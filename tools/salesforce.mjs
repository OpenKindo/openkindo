// 将 OpenKindo 的开放操作和上游参考材料分开索引，不将参考样例合并进 SDK。
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { parse } from 'yaml'
import { loadPlatformModules, referenceOnlyPlatformModules } from './platform.mjs'

const dir = 'contracts/reference/salesforce/'
const read = path => readFileSync(path, 'utf8')
const snapshot = name => read(dir + 'snapshot/' + name)
const rows = name => snapshot(name + '.jsonl').trim().split(/\r?\n/).map(line => JSON.parse(line))
const scope = parse(read(dir + 'scope.yaml'))
const api = parse(read('contracts/public/platform/v1.openapi.yaml'))
const graphql = parse(read(dir + 'graphql.yaml'))
const modules = loadPlatformModules(api)
const entries = new Map()

function add(kind, name, details, status) {
  const key = kind + ':' + name
  assert(!entries.has(key), '重复索引 ' + key)
  entries.set(key, { key, status, details })
}

for (const { name, status, ...details } of modules.values()) add('module', name, details, status)
for (const name of referenceOnlyPlatformModules) {
  assert.equal(modules.get(name)?.status, 'abandoned', '请核对接口决策 ' + name)
}

// 旧密码路径也能匹配通用外部 ID 模板。明确排除后再对照，避免误报兼容。
const retiredRoute = /\/(?:soap|graphql|process\/rules|composite\/graph|sobjects\/SelfServiceUser|chatter|apexrest|services\/async)(?:\/|$)/i
const signature = path => path.replace(/\{[^}]+\}/g, '{}')
for (const [path, item] of Object.entries({ ...api.paths, ...api['x-salesforce-path-variants'] })) {
  const variant = !Object.hasOwn(api.paths, path)
  for (const [method, op] of Object.entries(item)) {
    if (method === 'parameters') continue
    assert(!retiredRoute.test(path), '确认放弃的资源不得发布 ' + path)
    if (variant) {
      assert(Object.keys(api.paths).some(p => signature(p) === signature(path) && api.paths[p][method]), path)
    }
    // 合并路径级参数，操作级同名参数覆盖对应项，单条检索即可构造请求。
    const parameters = new Map()
    for (const p of [...(item.parameters ?? []), ...(op.parameters ?? [])]) {
      parameters.set(p.in + ':' + p.name, p)
    }
    for (const [, name] of path.matchAll(/\{([^}]+)\}/g)) {
      assert(parameters.get('path:' + name)?.required, op.operationId + ' 缺少路径参数 ' + name)
    }
    add(variant ? 'variant' : 'rest', op.operationId, {
      method: method.toUpperCase(), path, ...op, parameters: [...parameters.values()],
    }, op['x-kindo-status'])
  }
}
add('reference', 'graphql', graphql, modules.get('GraphQL API').status)
for (const row of rows('objects')) add('object', row.name, row.fields)
for (const row of rows('postman')) {
  assert(!/^\/services\/soap(?:\/|$)/i.test(row.path), row.path)
  assert(!row.headers?.some(key => key.toLowerCase() === 'soapaction'), row.name)
  add('sample', row.name + '#' + row.id, row)
}

const proto = snapshot('pub.proto')
for (const [definition, name] of proto.matchAll(/(?:message|enum) (\w+) \{[\s\S]*?\n \}/g)) add('proto', name, definition)
for (const [signature, name] of proto.matchAll(/rpc (\w+) \(.*?;/g)) add('rpc', name, signature, modules.get('Pub/Sub API').status)
for (const apiName of ['metadata', 'tooling', 'partner', 'apex']) {
  const types = read('node_modules/@salesforce/types/lib/' + apiName + '.d.ts')
  for (const definition of types.split(/^export type /m).slice(1)) {
    const name = definition.split(' ', 1)[0]
    if (name !== 'ApiSchemaTypes') add(apiName, name, definition.trim())
  }
}

for (const group of scope.groups) {
  for (const [kind, names] of Object.entries(group.refs)) {
    for (const name of names) {
      const key = kind + ':' + name
      const matches = kind === 'sample'
        ? [...entries.values()].filter(row => name.endsWith('*') ? row.key.startsWith(key.slice(0, -1)) : row.key.startsWith(key + '#'))
        : [entries.get(key)].filter(Boolean)
      assert(matches.length, '找不到参考定义 ' + key)
      for (const row of matches) {
        assert(!row.module, '重复归属 ' + row.key)
        Object.assign(row, { module: group.module, product: group.product, boundary: group.boundary })
      }
    }
  }
}

const all = [...entries.values()]
const rest = all.filter(r => r.key.startsWith('rest:'))
const dataRoot = entries.get('rest:resources').details.path
// 路径匹配只产生候选，不能证明请求体、响应或权限等价。处理集合中的版本和尾斜线差异。
const routes = rest.filter(r => !r.details['x-kindo-extension']).map(({ key, details }) => ({
  key, method: details.method, parts: details.path.split('/'),
}))
const gaps = []
for (const row of all.filter(r => r.key.startsWith('sample:'))) {
  const { path, method } = row.details
  if (path.endsWith('/graphql') && method === graphql.method) {
    row.reference = 'reference:graphql'
    row.status = entries.get(row.reference).status
    continue
  }
  const parts = path.replace(/^\/services\/data\/v(?:\{version\}|\d+\.\d+)(?=\/|$)/, dataRoot)
    .replace(/\/$/, '').split('/')
  row.candidates = retiredRoute.test(path) ? [] : routes.filter(route => route.method === method && route.parts.length === parts.length &&
    route.parts.every((part, i) => part === parts[i] || (part.startsWith('{') && parts[i])))
    .map(route => route.key)
  if (!row.candidates.length) gaps.push({ key: row.key, method, path })
}
// 对照官方类型中的 Metadata 操作及同名 Response，不解析 WSDL，也不生成 SOAP 客户端。
const metadataOps = all.filter(r => /^metadata:[a-z]/.test(r.key) && entries.has(r.key + 'Response'))
assert.equal(metadataOps.length, 15, '请复核 Metadata 操作与 v68.0 的对应关系')
for (const source of metadataOps) {
  const name = source.key.slice('metadata:'.length)
  const op = entries.get('rest:' + name)
  assert(op?.module === 'metadata', '未映射 Metadata 操作 ' + name)
  const native = ['deploy', 'checkDeployStatus', 'deployRecentValidation', 'cancelDeploy'].includes(name)
  assert.equal(op.details['x-kindo-extension'] === true, !native, name)
  source.rest = op.key
  source.status = op.status
  op.reference = source.key
}
for (const item of all.filter(r => /^(rest|variant):/.test(r.key))) {
  if (!item.module) {
    const tag = item.details.tags[0]
    const group = scope.byTag[tag]
    assert(group, '操作缺少分组 ' + item.key)
    Object.assign(item, { module: tag, ...group })
  }
  assert(item.module && item.product && item.boundary, '操作缺少模块或边界 ' + item.key)
}
const rpc = all.filter(r => r.key.startsWith('rpc:'))
assert.equal(rpc.length, 6)
assert(rpc.every(r => r.module && r.boundary), 'Pub/Sub RPC 缺少职责映射')
assert(rest.length, '缺少 HTTP 操作')

const term = process.argv[2]?.toLowerCase()
if (term === 'gaps') {
  console.log(JSON.stringify({ count: gaps.length, referenceOnly: all.filter(r => r.reference === 'reference:graphql').length, gaps }, null, 2))
} else if (term) {
  const hits = all.filter(r => r.key.toLowerCase().includes(term) || r.module?.toLowerCase() === term ||
    r.product?.toLowerCase() === term || r.details?.path?.toLowerCase().includes(term))
  if (hits.length === 0) throw new Error('无匹配结果 ' + term)
  const exact = hits.find(r => r.key.toLowerCase() === term)
  console.log(JSON.stringify(exact ?? hits.map(({key, status, module, product}) => ({key, status, module, product})), null, 2))
} else {
  const stats = Object.create(null)
  for (const {key} of all) stats[key.split(':')[0]] = (stats[key.split(':')[0]] ?? 0) + 1
  for (const [name, rows] of [['Salesforce 模块', [...modules.values()]], ['HTTP 操作', rest]]) {
    const count = status => rows.filter(row => row.status === status).length
    console.log(name + '：确认放弃 ' + count('abandoned') + '，已开发 ' + count('implemented') + '，待开发 ' + count('pending'))
  }
  console.log(stats)
  mkdirSync('target', { recursive: true })
  writeFileSync('target/salesforce.jsonl', all.map(row => JSON.stringify(row)).join('\n') + '\n')
}
