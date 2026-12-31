import { checkDeployStatus, deploy } from '../contracts/generated/client.ts'
import type { RestError } from '../contracts/generated/client.ts'

function options(token: string) {
  return { headers: { Authorization: 'Bearer ' + token }, redirect: 'error' } as const
}

function failure(errors: RestError[]) {
  return new Error(errors.map(e => e.errorCode + ' ' + e.message).join('\n'))
}

/** 传入已打包的复核定义。保存任务 ID，超时先核实原请求。 */
export async function startReviewDeployment(token: string, zip: Blob, checkOnly: boolean) {
  const result = await deploy({
    json: { deployOptions: { checkOnly, singlePackage: true, rollbackOnError: true } },
    file: zip,
  }, options(token))
  if (result.status !== 201) throw failure(result.data)
  return result.data.id
}

/** 每次只查询一次。校验通过或部署完成后，启用仍由 Packaging 决定。 */
export async function readReviewDeployment(token: string, id: string) {
  const result = await checkDeployStatus(id, { includeDetails: true }, options(token))
  if (result.status !== 200) throw failure(result.data)
  const job = result.data.deployResult
  if (result.data.id !== id || (job?.id && job.id !== id)) throw new Error('部署任务 ID 不匹配')
  if (typeof job?.done !== 'boolean') throw new Error('缺少部署完成标志')
  if (!job.done) return null
  if (!job.success || job.status !== 'Succeeded') {
    const error = job.details?.componentFailures?.[0]
    throw new Error(error?.problem ? [error.fullName, error.problem].join(' ') : '部署未成功 ' + job.status)
  }
  if (typeof job.checkOnly !== 'boolean') throw new Error('无法区分校验与部署')
  return job.checkOnly ? 'validated' : 'deployed'
}
