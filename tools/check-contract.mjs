import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'

const read = path => readFileSync(path, 'utf8')
const api = parse(read('contracts/public/platform/v1.openapi.yaml'))
const scenario = JSON.parse(read('examples/invoice-review.json'))

function checkReferences(value) {
  if (!value || typeof value !== 'object') return
  if ('$ref' in value) assert.match(value.$ref, /^#\//, '开放契约只允许文档内引用')
  Object.values(value).forEach(checkReferences)
}
checkReferences(api)

const dataRoot = '/services/data/v1'
for (const path of Object.keys({ ...api.paths, ...api['x-salesforce-path-variants'] })) {
  if (path.startsWith('/services/data/')) {
    assert(path === dataRoot || path.startsWith(dataRoot + '/'), '数据资源路径版本错误 ' + path)
  }
}
const base = dataRoot + '/sobjects/'
const querySchema = '#/components/schemas/LogicalObjectSql'
for (const path of ['/query', '/queryAll', '/tooling/query']) {
  const query = api.paths[dataRoot + path].get
  assert.equal(query.parameters.find(p => p.name === 'q')?.schema.$ref, querySchema, path)
}
const bulk = api.paths[dataRoot + '/jobs/query'].post.requestBody.content['application/json']
assert.equal(bulk.schema.properties.query.$ref, querySchema, '批量和同步查询必须使用同一逻辑对象 SQL 契约')
const composite = api.paths[dataRoot + '/composite'].get.responses[200].content['application/json']
assert(!Object.hasOwn(composite.schema.properties, 'graph'), '资源发现不能发布已放弃的 Composite Graph')
assert(!/\b(?:SOQL|SOSL|chatterPost|SelfServiceUser|apexProcessingTime)\b/i.test(JSON.stringify(api)),
  '请从公开契约中移除已放弃的查询语言、动作与字段')

function operation(path, method, id) {
  const op = api.paths[path][method]
  assert.equal(op.operationId, id)
  return op
}
const json = response => response.content['application/json']
const versions = operation('/services/data', 'get', 'versions')
const resources = operation(dataRoot, 'get', 'resources')
assert.equal(json(versions.responses[200]).example.find(v => v.version === '1')?.url, dataRoot)
for (const path of Object.values(json(resources.responses[200]).example)) {
  assert(api.paths[path], '资源目录中的地址未定义 ' + path)
}
const describe = operation(base + '{sObject}/describe', 'get', 'describeSObject')
const byId = operation(base + '{sObject}/{fieldName}/{fieldValue}', 'get', 'getSObjectByExternalId')
const info = json(describe.responses[200]).examples.invoice.value
const records = json(byId.responses[200]).examples
assert.equal(info.name, 'Invoice')
assert.deepEqual(scenario.sandboxes.map(s => s.org), ['A', 'B'])
for (const { org, invoice } of scenario.sandboxes) {
  assert.deepEqual(records['sandbox' + org].value, invoice, 'Sandbox ' + org + ' 与账单样例不一致')
  assert.deepEqual(invoice.attributes, { type: info.name, url: base + info.name + '/' + invoice.Id })
  assert.equal(invoice.ExternalId__c, 'INV-42')
  assert.equal(invoice.CurrencyIsoCode, 'CNY')
  assert(Number.isSafeInteger(invoice.OutstandingMinor__c))
  for (const [key, type] of Object.entries({ Id: 'id', ExternalId__c: 'string', CurrencyIsoCode: 'picklist', OutstandingMinor__c: 'double' })) {
    const field = info.fields.find(f => f.name === key)
    assert.equal(field?.type, type, 'Describe 与账单不一致 ' + key)
    assert.equal(field.updateable, false)
    if (key === 'ExternalId__c') assert.equal(field.externalId, true)
    if (key === 'OutstandingMinor__c') assert.equal(field.scale, 0)
  }
}
const create = operation(base + '{sObject}', 'post', 'createRecord')
const submit = operation(dataRoot + '/actions/custom/{actionType}/{actionName}', 'post', 'invokeCustomAction')
assert.deepEqual(json(create.requestBody).example, scenario.draft.values)
const { actor, ...inputs } = scenario.submit
assert.equal(actor, scenario.draft.owner)
assert.equal(json(create.responses[201]).example.id, inputs.recordId)
assert.deepEqual(json(submit.requestBody).example.inputs, [inputs])
const { status, version } = scenario.expectedAfterRetry
assert.deepEqual(json(submit.responses[200]).examples.submitted.value[0].outputValues, { status, version })
assert.equal(scenario.expectedAfterRetry.OutstandingMinor__c, records.sandboxA.value.OutstandingMinor__c)

const exportPath = dataRoot + '/metadata/retrieveRequest'
const retrieve = operation(exportPath, 'post', 'retrieve')
const poll = operation(exportPath + '/{id}', 'get', 'checkRetrieveStatus')
const fullName = scenario.package.object.fullName
assert.deepEqual(json(retrieve.requestBody).example.unpackaged.types, [{ name: 'CustomObject', members: [fullName] }])
const accepted = retrieve.responses[202]
const id = json(accepted).example.id
assert.equal(accepted.headers.Location.example, exportPath + '/' + id)
const progress = json(poll.responses[200]).examples
for (const { value } of Object.values(progress)) assert.equal(value.id, id)
assert.equal(progress.success.value.fileProperties[0].fullName, fullName)
