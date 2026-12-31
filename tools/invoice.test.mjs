import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { queryInvoice, readInvoice } from '../examples/read-invoice.ts'
import { readReviewDeployment, startReviewDeployment } from '../examples/deploy-review.ts'
import { readReviewExport, startReviewExport } from '../examples/retrieve-review.ts'
import { invokeCustomAction } from '../contracts/generated/client.ts'

const api = JSON.parse(readFileSync('contracts/generated/openapi.json', 'utf8'))
const scenario = JSON.parse(readFileSync('examples/invoice-review.json', 'utf8'))
const prefix = '/services/data/v1/sobjects/'
const describe = api.paths[prefix + '{sObject}/describe'].get
const read = api.paths[prefix + '{sObject}/{fieldName}/{fieldValue}'].get
const examples = op => op.responses[200].content['application/json'].examples
const info = examples(describe).invoice.value
const record = examples(read)
const origin = api.servers[0].url
process.env.KINDO_SANDBOX_ORIGIN = origin

const exportPath = '/services/data/v1/metadata/retrieveRequest'
const submitExport = api.paths[exportPath].post
const accepted = submitExport.responses[202].content['application/json'].example
const progress = examples(api.paths[exportPath + '/{id}'].get)

test('部署受理后再查终态，区分校验通过、候选部署和 HTTP 200 中的组件失败', async t => {
  const path = '/services/data/v1/metadata/deployRequest'
  const accepted = api.paths[path].post.responses[201].content['application/json'].example
  const { pending, succeeded, validated, invalidLookup } = examples(api.paths[path + '/{deployRequestId}'].get)
  const statuses = [pending.value, succeeded.value, validated.value, invalidLookup.value]
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (init.method === 'POST') {
      assert.equal(url, origin + path)
      assert.equal(JSON.parse(await init.body.get('json').text()).deployOptions.checkOnly, false)
      return Response.json(accepted, { status: 201 })
    }
    const status = statuses.shift()
    assert.equal(url, origin + path + '/' + status.id + '?includeDetails=true')
    return Response.json(status)
  })
  const id = await startReviewDeployment('publisher', new Blob([], { type: 'application/zip' }), false)
  assert.equal(await readReviewDeployment('publisher', id), null)
  assert.equal(await readReviewDeployment('publisher', id), 'deployed')
  assert.equal(await readReviewDeployment('publisher', validated.value.id), 'validated')
  await assert.rejects(readReviewDeployment('publisher', invalidLookup.value.id), /review__Invoice__c.*Lookup/)
})

test('取回定义时提交清单，沿用任务号，成功后才请求 ZIP', async t => {
  const bytes = Buffer.from('PK\x05\x06' + '\0'.repeat(18))
  const fetch = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.headers.Authorization, 'Bearer publisher')
    if (init.method === 'POST') {
      assert.equal(url, origin + exportPath)
      assert.equal(init.headers['Idempotency-Key'], 'export-42')
      assert.deepEqual(JSON.parse(init.body), submitExport.requestBody.content['application/json'].example)
      return Response.json(accepted, { status: 202 })
    }
    assert.equal(init.method, 'GET')
    const path = origin + exportPath + '/' + accepted.id
    if (url === path + '?includeZip=false') return Response.json(progress.success.value)
    assert.equal(url, path + '?includeZip=true')
    return Response.json({ ...progress.success.value, zipFile: bytes.toString('base64') })
  })
  const id = await startReviewExport('publisher', 'export-42')
  assert.equal(id, accepted.id)
  assert.deepEqual(await readReviewExport('publisher', id), bytes)
  assert.equal(fetch.mock.callCount(), 3)
})

test('取回尚未完成或任务失败时不下载，下载时撤权则停止', async t => {
  const responses = [progress.pending.value, progress.failed.value, progress.success.value]
  const denied = api.components.responses.Forbidden.content['application/json'].examples.forbidden.value
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    const download = responses.length === 0
    assert.equal(url, origin + exportPath + '/' + accepted.id + '?includeZip=' + download)
    return download ? Response.json(denied, { status: 403 }) : Response.json(responses.shift())
  })
  const read = () => readReviewExport('publisher', accepted.id)
  assert.equal(await read(), null)
  await assert.rejects(read(), { message: progress.failed.value.errorMessage })
  await assert.rejects(read(), /INSUFFICIENT_ACCESS/)
  assert.equal(fetch.mock.callCount(), 4)
})

test('同一生成客户端仅切换令牌，按外部编号读取原始记录', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url, init) => {
    const token = init.headers.Authorization
    assert.equal(init.method, 'GET')
    if (url === origin + prefix + 'Invoice/describe') return Response.json(info)
    const target = new URL(url)
    assert.equal(target.origin + target.pathname, origin + prefix + 'Invoice/ExternalId__c/INV-42')
    assert.deepEqual([...target.searchParams], [])
    const org = scenario.sandboxes.find(s => token === 'Bearer ' + s.app)?.org
    return Response.json(record['sandbox' + org].value)
  })
  for (const { app, invoice } of scenario.sandboxes) assert.deepEqual(await readInvoice(app), invoice)
  assert.equal(fetch.mock.callCount(), 4)
})

test('逻辑对象 SQL 保留双引号和字面量，同一查询只切换令牌核对两张账单', async t => {
  const path = '/services/data/v1/query'
  const operation = api.paths[path].get
  const sql = operation.parameters.find(p => p.name === 'q').example
  const page = operation.responses[200].content['application/json'].example
  assert.deepEqual(page.records, [scenario.sandboxes[0].invoice])
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === origin + prefix + 'Invoice/describe') return Response.json(info)
    const target = new URL(url)
    assert.equal(init.method, 'GET')
    assert.equal(target.origin + target.pathname, origin + path)
    assert.deepEqual([...target.searchParams], [['q', sql]])
    const { invoice } = scenario.sandboxes.find(s => init.headers.Authorization === 'Bearer ' + s.app)
    return Response.json({ ...page, records: [invoice] })
  })
  for (const { app, invoice } of scenario.sandboxes) assert.deepEqual(await queryInvoice(app), invoice)
})

test('查询拒绝时保留错误，不退回宽松读取，也不从多条记录中任选一张', async t => {
  const rejected = api.components.responses.InvalidQuery.content['application/json'].examples.unsupported.value
  const responses = [
    Response.json(rejected, { status: 400 }),
    Response.json({ done: false, totalSize: 2, records: [record.sandboxA.value] })
  ]
  t.mock.method(globalThis, 'fetch', async url =>
    url === origin + prefix + 'Invoice/describe' ? Response.json(info) : responses.shift())
  await assert.rejects(queryInvoice('author'), /MALFORMED_QUERY/)
  await assert.rejects(queryInvoice('author'), /唯一可见账单/)
})

test('Describe 缺少金额字段时停止查询', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ ...info, fields: info.fields.filter(f => f.name !== 'OutstandingMinor__c') }))
  await assert.rejects(readInvoice('viewer'), /字段权限/)
  await assert.rejects(queryInvoice('viewer'), /字段权限/)
  assert.equal(fetch.mock.callCount(), 2)
})

test('批量复核逐项判定，HTTP 成功时仍可有版本冲突', async t => {
  const path = '/services/data/v1/actions/custom/{actionType}/{actionName}'
  const submit = api.paths[path].post
  const { submitted, conflict } = examples(submit)
  const { actor, ...input } = scenario.submit
  const inputs = [input, { ...input, requestId: 'req-43' }]
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, origin + '/services/data/v1/actions/custom/flow/review__submitInvoiceReview')
    assert.equal(init.method, 'POST')
    assert.deepEqual(JSON.parse(init.body), { inputs })
    return Response.json([...submitted.value, ...conflict.value])
  })
  const result = await invokeCustomAction('flow', 'review__submitInvoiceReview', { inputs },
    { headers: { Authorization: 'Bearer ' + actor } })
  assert.equal(result.status, 200)
  assert.deepEqual(result.data.map(item => item.isSuccess), [true, false])
  assert.equal(result.data[0].outputValues.version, scenario.expectedAfterRetry.version)
  assert.equal(result.data[1].errors[0].statusCode, 'INVALID_API_INPUT')
  assert.equal(result.data[1].outputValues, null)
})

test('识别 REST 错误数组，区分同为 403 的授权失败和限额耗尽', async t => {
  const forbidden = api.components.responses.Forbidden.content['application/json'].examples
  const missing = api.components.responses.NotFound.content['application/json'].example
  let failure
  t.mock.method(globalThis, 'fetch', async url => url.endsWith('/describe') ? Response.json(info) : failure)
  for (const [status, body, code] of [
    [403, forbidden.forbidden.value, /INSUFFICIENT_ACCESS/],
    [403, forbidden.limit.value, /REQUEST_LIMIT_EXCEEDED/],
    [404, missing, /NOT_FOUND/],
    [300, ['/one', '/two'], /匹配多张/],
  ]) {
    failure = Response.json(body, { status })
    await assert.rejects(readInvoice('author'), code)
  }
})
