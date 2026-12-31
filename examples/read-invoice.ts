import { describeSObject, getSObjectByExternalId, query } from '../contracts/generated/client.ts'
import type { RestError, SObjectRecord } from '../contracts/generated/client.ts'

function failure(errors: RestError[]) {
  return new Error(errors.map(error => `${error.errorCode} ${error.message}`).join('\n'))
}

/** 使用当前应用和用户的令牌，不接收客户端指定的 Org。 */
async function invoiceAccess(token: string) {
  const options = { headers: { Authorization: 'Bearer ' + token }, redirect: 'error' } as const
  const description = await describeSObject('Invoice', options)
  if (description.status !== 200) throw failure(description.data)
  const fields = ['Id', 'ExternalId__c', 'CurrencyIsoCode', 'OutstandingMinor__c']
  const readable = new Set(description.data.fields.map(field => field.name))
  if (fields.some(field => !readable.has(field))) throw new Error('当前身份缺少查账字段权限')
  return options
}

function checkedInvoice(invoice: SObjectRecord) {
  if (invoice.attributes.type !== 'Invoice' || typeof invoice.Id !== 'string'
    || invoice.ExternalId__c !== 'INV-42' || typeof invoice.CurrencyIsoCode !== 'string'
    || typeof invoice.OutstandingMinor__c !== 'number' || !Number.isSafeInteger(invoice.OutstandingMinor__c)) {
    throw new Error('账单字段或金额无效')
  }
  return invoice
}

export async function readInvoice(token: string) {
  const options = await invoiceAccess(token)
  const result = await getSObjectByExternalId(
    'Invoice', 'ExternalId__c', 'INV-42', options,
  )
  if (result.status === 300) throw new Error('外部编号匹配多张账单')
  if (result.status !== 200) throw failure(result.data)
  return checkedInvoice(result.data)
}

/** 固定样例展示逻辑对象投影。按动态外部编号查账时可直接调用上面的记录接口。 */
export async function queryInvoice(token: string) {
  const options = await invoiceAccess(token)
  const q = `SELECT "Id", "ExternalId__c", "CurrencyIsoCode", "OutstandingMinor__c" FROM "Invoice" WHERE "ExternalId__c" = 'INV-42'`
  const result = await query({ q }, options)
  if (result.status !== 200) throw failure(result.data)
  const { records, done, totalSize } = result.data
  if (!done || totalSize !== 1 || records.length !== 1 || !records[0]) {
    throw new Error('查询未返回唯一可见账单')
  }
  return checkedInvoice(records[0])
}
