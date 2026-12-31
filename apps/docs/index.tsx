import { useEffect, useState } from 'react'
import { Download, ArrowRight } from 'lucide-react'
import { scopes } from './platform'
import sample from '../../examples/invoice-review.json'

declare const __GUIDE__: {
  groups: {
    group: string
    modules: { name: string; status: 'pending' | 'implemented'; description: string }[]
  }[]
  pending: number
  implemented: number
  requests: { describeSObject: string; getSObjectByExternalId: string; query: string }
  invoiceSql: string
  version: string
}
const { groups, requests, invoiceSql, version, pending, implemented } = __GUIDE__
export const operationCount = pending + implemented
export const guideTitles: Record<string, [string, string]> = {
  developers: ['开发者文档', 'Developers'],
  'developers/platform': ['平台模块', 'Platform modules'],
  'developers/tutorials': ['双 Sandbox 查账', 'Two-sandbox tutorial'],
  'developers/iot': ['设备接入', 'Device integration'],
  'developers/application-notes': ['账单复核扩展', 'Invoice review extension'],
  'developers/reference': ['API 参考', 'API reference'],
  'developers/tools': ['开发工具', 'Developer tools']
}
const downloads = '/developers/downloads/'
type Props = { en: boolean; id: string; href: (id: string) => string }
for (const { modules } of groups) {
  for (const { name } of modules) if (!scopes[name]) throw Error('缺少模块英文说明 ' + name)
}

function PlatformDirectory({ en }: Pick<Props, 'en'>) {
  const [selected, select] = useState('')
  return (
    <>
      <p>
        {en
          ? 'OpenKindo Platform v1 follows Salesforce Platform and uses Salesforce API v68.0 as its baseline. Pending modules are documented for planning and are not yet available.'
          : 'OpenKindo Platform v1 参照完整的 Salesforce Platform，接口以 Salesforce API v68.0 为基线。标为「待开发」的模块可查阅设计，暂未通过完整验收。'}
      </p>
      <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">
        {en ? 'Salesforce capability' : 'Salesforce 能力分组'}
        <select
          className="max-w-full rounded-md border border-slate-300 px-3 py-2 text-cyan-900"
          value={selected}
          onChange={event => select(event.target.value)}
        >
          <option value="">{en ? 'All groups' : '全部分组'}</option>
          {groups.map(({ group }) => <option key={group}>{group}</option>)}
        </select>
      </label>
      {groups.filter(({ group }) => !selected || group === selected).map(({ group, modules }) => (
        <section key={group}>
          <h2>{group}</h2>
          <dl className="divide-y divide-slate-200 border-t border-slate-200">
            {modules.map(({ name, description, status }) => (
              <div key={name} className="py-4">
                <dt className="flex flex-wrap items-center gap-2 font-bold">
                  {name}
                  {status === 'pending' ? (
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                      {en ? 'Pending' : '待开发'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-900">
                      {en ? 'Implemented' : '已开发'}
                    </span>
                  )}
                </dt>
                <dd className="mt-1 leading-7 text-slate-600">{en ? scopes[name] : description}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}

function Resources() {
  return (
    <div className="flex flex-wrap gap-5 my-6">
      {['openapi.json', 'client.d.ts'].map((f) => (
        <a
          className="flex gap-2 items-center text-cyan-800 font-semibold"
          download
          key={f}
          href={downloads + f}
        >
          <Download size={17} />
          {f}
        </a>
      ))}
    </div>
  )
}
function Reference({ en }: Pick<Props, 'en'>) {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const script = document.createElement('script')
    script.src = downloads + 'scalar.js'
    let reference: { destroy?: () => void } | undefined
    const controller = new AbortController()
    script.onload = async () => {
      if (!script.isConnected) return
      const { Scalar } = window as Window & {
        Scalar?: { createApiReference: (id: string, config: object) => { destroy?: () => void } }
      }
      if (!Scalar) return setFailed(true)
      try {
        const response = await fetch(downloads + 'openapi.json', { signal: controller.signal })
        if (!response.ok) throw Error(response.statusText)
        const spec = await response.json()
        if (controller.signal.aborted) return
        // 只标记 Scalar 目录与标题，下载链接仍指向未经修饰的契约。
        for (const path of Object.keys(spec.paths)) {
          for (const method of Object.keys(spec.paths[path])) {
            const op = spec.paths[path][method]
            if (op['x-kindo-status'] === 'pending') {
              op.summary = (en ? '[Pending] ' : '【待开发】') + (op.summary || op.operationId)
            }
          }
        }
        reference = Scalar.createApiReference('#kindo-reference', {
          content: spec,
          showDeveloperTools: 'never',
          hideClientButton: true,
          hideDownloadButton: true,
          agent: { disabled: true },
          hideTestRequestButton: true,
          withDefaultFonts: false,
          telemetry: false
        })
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    script.onerror = () => setFailed(true)
    document.body.append(script)
    return () => {
      controller.abort()
      script.remove()
      reference?.destroy?.()
    }
  }, [en])
  return (
    <div className="bg-white">
      <div className="px-[5%] py-6">
        <h1 className="text-3xl font-bold">OpenKindo Platform API · {version}</h1>
        <p>
          {en
            ? `Draft · ${implemented} implemented · ${pending} pending. Descriptions in Chinese. Synthetic examples.`
            : `契约草案 · 已开发 ${implemented} 项，待开发 ${pending} 项。示例为合成数据。`}
        </p>
        <Resources />
        {failed && (
          <p role="alert">
            {en ? 'Unable to load Scalar. Download the spec above.' : 'Scalar 加载失败，请下载上方契约。'}
          </p>
        )}
      </div>
      <div id="kindo-reference" />
    </div>
  )
}

export function Docs({ id, en, href }: Props) {
  const t = (zh: string, eng: string) => (en ? eng : zh)
  const [index, setIndex] = useState(0)
  const { invoice, app } = sample.sandboxes[index]!
  const link = (key: string) => (
    <a
      className="flex items-center justify-between gap-4 text-cyan-800 font-semibold py-4 border-b border-slate-200"
      key={key}
      href={href(key)}
    >
      {guideTitles[key]?.[+en] ?? 'Setup'}
      <ArrowRight size={17} />
    </a>
  )
  if (id === 'developers/reference') return <Reference en={en} />
  return (
    <main className="max-w-6xl mx-auto grid md:grid-cols-[245px_1fr] gap-8 lg:gap-16 px-6 py-12">
      <aside className="border-r border-slate-200 pr-4 max-md:flex max-md:overflow-auto">
        {Object.entries(guideTitles).map(([key, labels]) => (
          <a
            className="block rounded px-4 py-3 text-sm whitespace-nowrap hover:text-cyan-700 aria-[current=page]:bg-cyan-50 aria-[current=page]:font-bold"
            aria-current={id === key ? 'page' : undefined}
            key={key}
            href={href(key)}
          >
            {labels[+en]}
          </a>
        ))}
      </aside>
      <article className="guide min-w-0">
        <div className="font-bold text-sm text-cyan-700">OpenKindo DEVELOPERS　/　{version}</div>
        <h1 className="font-bold text-4xl mt-3 mb-6">{guideTitles[id]![+en]}</h1>
        <p>
          {t(
            '当前为开发预览。接口来自 OpenAPI 草案，所有演示均使用合成数据。',
            'Developer preview. APIs follow the draft OpenAPI specification and demos use synthetic data.'
          )}
        </p>
        {id === 'developers' && (
          <>
            <h2>{t('从第一笔查询开始', 'Start with a query')}</h2>
            <p>
              {t(
                '在两个独立环境中查找同一外部编号，理解身份、字段权限与数据隔离，再查看如何安装复核扩展。',
                'Look up one external ID in two isolated environments, check field permissions and explore an invoice review extension.'
              )}
            </p>
            {link('developers/tutorials')}
            {link('developers/application-notes')}
            {link('developers/platform')}
            <h2>{t('连接业务系统与设备', 'Connect apps and devices')}</h2>
            {link('developers/iot')}
            {link('developers/reference')}
            {link('developers/tools')}
            <Resources />
          </>
        )}
        {id === 'developers/platform' && (
          <>
            <PlatformDirectory en={en} />
            {link('setup')}
          </>
        )}
        {id === 'developers/tutorials' && (
          <>
            <h2>1. {t('选择授权环境', 'Select the authorized environment')}</h2>
            <p>
              {t(
                '实际调用时使用目标 Org 颁发给当前应用的访问令牌。切换环境时同时更换令牌和服务地址。',
                'Use an access token for the calling application in the target Org. Change both host and token when switching environments.'
              )}
            </p>
            <div className="flex gap-2 items-center flex-wrap">
              {sample.sandboxes.map(({ org }, i) => (
                <button
                  className="rounded border border-cyan-700 py-2 px-4 aria-pressed:bg-cyan-800 aria-pressed:text-white"
                  aria-pressed={i === index}
                  key={org}
                  onClick={() => setIndex(i)}
                >
                  Sandbox {org}
                </button>
              ))}
              <code>{app}</code>
            </div>
            <h2>2. {t('核对字段可见性', 'Check field visibility')}</h2>
            <pre>{requests.describeSObject}</pre>
            <p>
              {t(
                '检查 Describe 结果中是否包含 ExternalId__c、CurrencyIsoCode 和 OutstandingMinor__c。不可读时停止查询。',
                'Check that Describe includes ExternalId__c, CurrencyIsoCode and OutstandingMinor__c. Stop if any required field is unavailable.'
              )}
            </p>
            <h2>3. {t('按外部编号读取账单', 'Read the invoice by external ID')}</h2>
            <pre>{requests.getSObjectByExternalId.replace('{fieldValue}', invoice.ExternalId__c)}</pre>
            <pre aria-live="polite">{JSON.stringify(invoice, null, 2)}</pre>
            <p>
              {t(
                '未清金额以分计。当前账单为 ',
                'The outstanding balance is in minor units. This invoice has '
              )}
              <strong>
                {invoice.OutstandingMinor__c} {t('分', 'fen')} · CNY{' '}
                {(invoice.OutstandingMinor__c / 100).toFixed(2)}
              </strong>
            </p>
            <p>
              {t(
                '401 请重新认证，403 请核实当前授权。404 可能表示记录不存在或对当前身份不可见。',
                'Reauthenticate on 401. Check permissions on 403. A 404 can mean the record is missing or hidden from this user.'
              )}
            </p>
            <h2>4. {t('用逻辑对象 SQL 复核金额', 'Verify the balance with logical object SQL')}</h2>
            <p>
              {t(
                '把下方 PostgreSQL 查询作为 q 参数传给生成客户端的 query 方法。双引号保留 Describe 返回的 API 名大小写。当前草案支持单对象只读查询、显式字段、等值条件和 LIMIT。',
                'Pass this PostgreSQL query as q to the generated query method. Double quotes preserve the case of API names returned by Describe. The draft supports one read-only object, explicit fields, an equality filter and LIMIT.'
              )}
            </p>
            <pre>{requests.query}{'\n'}{invoiceSql}</pre>
            <p>
              {t(
                'Invoice 是当前环境元数据中的逻辑对象。投影和筛选字段都需要读取权限。核对 records 中唯一一条账单的 OutstandingMinor__c，预期为 ',
                'Invoice is a logical object in this environment’s metadata. Both selected and filtered fields require read access. Check OutstandingMinor__c on the single invoice in records. Expect '
              )}
              <strong>{invoice.OutstandingMinor__c} {t('分', 'fen')}</strong>
              {t('。语法不支持时返回 400，字段无权时返回 403。', '. Unsupported syntax returns 400. Denied field access returns 403.')}
            </p>
            {link('developers/application-notes')}
            {link('developers/reference')}
          </>
        )}
        {id === 'developers/iot' && (
          <>
            <h2>{t('绑定设备云身份', 'Bind device identities')}</h2>
            <p>
              {t(
                '把厂商账号、设备云身份和生产序列号对应到当前租户下的设备，登记型号实际支持的指令。更换主板时保留旧绑定的有效期。',
                'Map vendor accounts, cloud identities and serial numbers to the current tenant. Register supported commands by model. Preserve the old binding interval when a board is replaced.'
              )}
            </p>
            <h2>{t('关联指令和回执', 'Reconcile commands and receipts')}</h2>
            <p>
              {t(
                '连接器保留原消息，设备服务校验租户、型号能力和动作权限。以弹宝为例，云端受理后未收到设备回执，应查回原尝试，等待仓位、实物与出仓时间匹配。',
                'Keep the original message. Check the tenant, model capability and action rights. If an eject receipt is lost after cloud acceptance, retrieve the attempt and match the slot, unit and dispense time.'
              )}
            </p>
            <h2>{t('核实交付', 'Verify delivery')}</h2>
            <p>
              {t(
                '服务运营依据实物记录确认交付，联网资产根据持续告警判断是否需要上门。重复消息不能触发第二次出仓。',
                'Service Operations verifies delivery from physical evidence. Connected Assets evaluates persistent alarms. Duplicate messages must never dispense a second unit.'
              )}
            </p>
          </>
        )}
        {id === 'developers/application-notes' && (
          <>
            <h2>{sample.package.object.fullName}</h2>
            <p>
              {t(
                '仅在 Sandbox A 启用复核包，依赖只读的 Billing.Invoice.read.v1。对象默认私有，查看者不能读取理由字段。',
                'Enable the review package only in Sandbox A with Billing.Invoice.read.v1. Reviews are private by default. Viewers cannot read the reason field.'
              )}
            </p>
            <pre>{JSON.stringify(sample.package.actions, null, 2)}</pre>
            <h2>{t('重试与撤权', 'Retries and revocation')}</h2>
            <p>
              {t(
                '响应丢失后用原请求号重试，预期只产生一次提交、一个事件和一个消费结果。若在提交前撤权，应拒绝执行且不新增事件。',
                'Retry with the same request ID after losing a response. Expect one submission, one event and one downstream effect. Revocation before execution must block the action without emitting an event.'
              )}
            </p>
            <pre>
              {JSON.stringify({ request: sample.submit, expected: sample.expectedAfterRetry }, null, 2)}
            </pre>
            {link('setup')}
          </>
        )}
        {id === 'developers/tools' && (
          <>
            <h2>{t('契约与类型', 'Contract and types')}</h2>
            <p>
              {t(
                '在仓库根目录运行以下命令，校验样例并生成 OpenAPI、Orval 客户端、TypeScript 类型与 Scalar 参考。',
                'Run these commands at the repository root to check examples and generate the OpenAPI bundle, Orval client, TypeScript declarations and Scalar reference.'
              )}
            </p>
            <pre>{'pnpm install --frozen-lockfile\npnpm contract'}</pre>
            <Resources />
            <p>
              {t('本地参考入口', 'Local reference')}　<code>target/kindo/index.html</code>
            </p>
            {link('developers/reference')}
            {link('setup')}
          </>
        )}
      </article>
    </main>
  )
}
