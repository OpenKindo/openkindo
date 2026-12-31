import { checkRetrieveStatus, retrieve } from '../contracts/generated/client.ts'
import type { RestError } from '../contracts/generated/client.ts'

function options(token: string, headers: Record<string, string> = {}) {
  return { headers: { Authorization: 'Bearer ' + token, ...headers }, redirect: 'error' } as const
}

function failure(errors: RestError[]) {
  return new Error(errors.map(e => e.errorCode + ' ' + e.message).join('\n'))
}

/** 保存返回的任务 ID。提交超时使用相同的请求号和清单恢复。 */
export async function startReviewExport(token: string, requestId: string) {
  const result = await retrieve({
    apiVersion: 68,
    singlePackage: true,
    unpackaged: {
      types: [{ name: 'CustomObject', members: ['review__InvoiceReview__c'] }],
      version: '68.0',
    },
  }, options(token, { 'Idempotency-Key': requestId }))
  if (result.status !== 202) throw failure(result.data)
  return result.data.id
}

/** 每次只查一次进度。未完成时返回 null，调用方稍后按原 ID 继续。 */
export async function readReviewExport(token: string, id: string) {
  const read = async (includeZip: boolean) => {
    const result = await checkRetrieveStatus(id, { includeZip }, options(token))
    if (result.status !== 200) throw failure(result.data)
    const job = result.data
    if (job.id !== id) throw new Error('取回任务 ID 不匹配')
    if (!job.done) return null
    if (!job.success || job.status !== 'Succeeded') {
      throw new Error(job.errorMessage ?? job.messages[0]?.problem ?? '取回失败')
    }
    return job
  }
  if (!await read(false)) return null
  const file = await read(true)
  if (!file?.zipFile) throw new Error('未取得元数据包')
  return Buffer.from(file.zipFile, 'base64')
}
