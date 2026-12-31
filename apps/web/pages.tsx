import { useEffect, useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  ChevronRight,
  ArrowRight,
  Orbit,
  Layers3,
  Radio,
  MapPin,
  ChartNoAxesCombined,
  Download,
  ArrowUpRight
} from 'lucide-react'
import { operationCount } from '@kindo/docs'
import { Pricing } from './pricing'
import { Illustration } from './illustrations'
import { Binary, NetworkArt } from './art'
import { topics, devices, demos, menus } from './catalog'
import type { Page } from './site'

const brands = [
  { icon: Radio, name: 'IoT Connector', key: 'platform/iot-connector' },
  { icon: Layers3, name: 'Assets', key: 'platform/assets' },
  { icon: MapPin, name: 'Locations', key: 'platform/locations' },
  { icon: ChartNoAxesCombined, name: 'Revenue', key: 'platform/revenue' },
  { icon: Orbit, name: 'Sora', key: 'platform/sora' }
]
const features = [
  [
    'platform/connected-assets',
    '设备基础设施',
    'Edge infrastructure',
    '掌握每一台设备的状态',
    'Intelligence at the edge',
    [
      'platform/assets',
      'platform/connected-assets',
      'platform/field-service',
      'use-cases/iot-preventative-maintenance'
    ]
  ],
  [
    'platform/iot-connector',
    '网络与连接',
    'Network and connectivity',
    '让不同设备说同一种语言',
    'One interface across device clouds',
    ['platform/iot-connector', 'developers/iot', 'use-cases/industrial-equipment-monitoring']
  ],
  [
    'platform/operations',
    '云端基础设施',
    'Cloud infrastructure',
    '把设备数据变成调度决策',
    'Turn signals into dispatch decisions',
    ['platform/operations', 'platform/locations', 'platform/sora', 'developers/reference']
  ],
  [
    'platform/revenue',
    '管理与监督',
    'Management and oversight',
    '从服务交付追踪到收入',
    'From delivery to revenue',
    ['platform/revenue', 'platform/payments', 'platform/accounting', 'platform/channel']
  ],
  [
    'platform',
    '应用开发',
    'Application development',
    '按你的业务方式开发',
    'Build around your business',
    ['developers', 'developers/tools', 'developers/tutorials', 'setup']
  ],
  [
    'devices/battery-swap',
    '支持的设备',
    'Supported devices',
    '一套平台，多种设备',
    'One platform, many devices',
    devices
  ]
] as const

function Links({ page, items }: { page: Page; items: readonly string[] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-x-5 gap-y-4">
      {items.map((id) => (
        <Link
          key={id}
          className="inline-flex items-center gap-2 font-bold text-cyan-800 hover:text-cyan-600"
          to={page.href(id)}
        >
          <ChevronRight size={17} className="shrink-0 text-cyan-500" />
          {page.label(id)}
        </Link>
      ))}
    </div>
  )
}
function Tour({ page }: { page: Page }) {
  const { en, href, t } = page
  const [step, select] = useState(0)
  const flow = [
    ['设备接入', 'Connect', 'platform/iot-connector', 'SWAP-01', 'Device cloud', 'Telemetry', 'Command'],
    ['资产投放', 'Deploy', 'platform/locations', 'STATION-07', 'Location', 'Battery', 'Slot'],
    ['服务交付', 'Deliver', 'platform/operations', 'SWAP-42', 'Return', 'Dispense', 'Receipt'],
    ['计费出账', 'Bill', 'developers/tutorials', 'INV-42', 'Usage', 'Billing', 'Invoice']
  ]
  const [, , key, code, ...events] = flow[step]!
  return (
    <div className="mx-auto max-w-6xl px-5 mt-12">
      <div className="monitor">
        <div className="flex items-center justify-between bg-white/5 px-5 py-4 text-white">
          <b className="tracking-[.18em]">OpenKindo</b>
          <span className="text-xs text-aqua">●　{t('换电业务演示', 'BATTERY SWAP DEMO')}</span>
        </div>
        <div className="flex justify-around gap-2 px-3 sm:px-12 pt-5">
          {flow.map((r, i) => (
            <button
              key={r[1]}
              className="pb-3 border-b-2 border-transparent text-slate-300 aria-pressed:border-aqua aria-pressed:text-aqua max-sm:text-xs"
              aria-pressed={step === i}
              onClick={() => select(i)}
            >
              {r[+en]}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-2 items-center px-[6%] pb-7 lg:pb-12 pt-5 gap-5 text-left">
          <div className="max-md:max-w-[300px] max-md:w-full mx-auto md:mx-0">
            <Illustration index={[5, 2, 1, 3][step]!} />
          </div>
          <div className="text-white">
            <div className="text-aqua font-mono text-sm">
              {code}　/　{events.join(' → ')}
            </div>
            <h3 className="font-bold text-2xl lg:text-4xl mt-5">{page.label(key!)}</h3>
            <p className="text-slate-300 my-6 leading-7">
              {
                [
                  t(
                    '登记机柜与设备云身份，读取每个仓位的电量和故障，确认哪些指令可用。',
                    'Bind the cabinet to a cloud identity and check charge, faults and supported commands.'
                  ),
                  t(
                    '把机柜投放到骑手站点，记录每块电池的序列号与实际仓位。',
                    'Place a cabinet at a rider station and match battery serial numbers to slots.'
                  ),
                  t(
                    '分别核实旧电池归还和新电池交付。回执不完整时，保留原始指令等待核对。',
                    'Verify both return and pickup. Keep the original command for reconciliation when receipts are incomplete.'
                  ),
                  t(
                    '核对套餐内次数与两次超额换电，在查账示例中对比同一外部编号下的金额。',
                    'Reconcile included swaps and two overages, then compare invoice balances across sandboxes.'
                  )
                ][step]
              }
            </p>
            <Link className="inline-flex items-center gap-2 text-aqua" to={href(key!)}>
              {t('查看详情', 'Explore')}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
      <div className="stand" />
    </div>
  )
}

export function Home(page: Page) {
  const { href, en, t } = page
  const { t: tr } = useTranslation()
  return (
    <main>
      <section className="hero relative text-center text-white">
        <Binary />
        <div className="relative">
          <h1>
            {t('面向共享经济的', 'Application infrastructure')}
            <br />
            {t('物联网经营平台', 'for intelligent devices')}
          </h1>
          <Link className="live" to={href('demo')}>
            {tr('live')}
            <ChevronRight size={18} />
          </Link>
          <div className="marks">
            {brands.map(({ icon: Icon, name, key }) => (
              <Link key={key} to={href(key)}>
                <Icon strokeWidth={2.5} />
                {name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="px-5">
        <Link
          to={href('blog')}
          className="latest group relative mx-auto flex max-md:flex-col gap-5 lg:gap-10 items-center rounded-xl p-5 text-left text-white"
        >
          <div className="w-60 max-md:w-full shrink-0 rounded-lg border border-white/25 overflow-hidden h-[136px] flex items-center bg-[#021522]">
            <NetworkArt variant={8} />
          </div>
          <div>
            <span className="text-aqua font-bold uppercase text-xs bg-[#145773] px-2 py-0.5 rounded-md">
              {tr('latest')}
            </span>
            <h2 className="mt-2 mb-1 font-bold text-2xl lg:text-[32px] group-hover:text-aqua">
              {t('探索 OpenKindo 开发者预览', 'Explore the OpenKindo developer preview')}
            </h2>
            <p className="text-sm text-slate-200">
              {t(
                '在两个独立的 Sandbox 中查询同一账单编号，了解 OpenKindo 如何隔离数据和管理权限。',
                'Look up one invoice ID in two sandboxes and see how OpenKindo separates data and permissions.'
              )}
            </p>
          </div>
        </Link>
      </div>
      <section className="text-center pt-11 pb-16 md:pb-28">
        <h2 className="headline">{t('从设备连接到日常经营', 'From connected devices to operations.')}</h2>
        <p className="text-lg lg:text-[26px] px-6 text-slate-600 mt-4">
          {t(
            '以换电站为例，体验设备接入、资产投放、服务交付与计费。',
            'Follow a battery from a connected station to a customer invoice.'
          )}
        </p>
        <Tour page={page} />
      </section>
      {features.map(([key, zh, eng, headline, title, items], i) => (
        <section
          className="feature grid lg:grid-cols-2 gap-10 lg:gap-20 mx-auto max-w-7xl px-6 py-14 md:py-22 items-center"
          key={key}
        >
          <div className={i % 2 ? 'lg:order-2' : ''}>
            <div className="font-bold text-cyan-700 mb-3 text-xl">{t(zh, eng)}</div>
            <h2 className="text-4xl lg:text-5xl font-bold text-balance leading-tight">
              {t(headline, title)}
            </h2>
            <p className="text-lg text-slate-600 leading-8 my-7">
              {topics[key]![1][+en]} {topics[key]![2][+en]}
            </p>
            <Links page={page} items={items} />
          </div>
          <Illustration index={i} />
        </section>
      ))}
      <section className="nav-dark text-center text-white px-5 py-20 mt-16">
        <h2 className="headline">{t('OpenKindo 产品规划', 'OpenKindo by the numbers')}</h2>
        <div className="max-w-5xl mx-auto flex justify-around gap-3 my-14">
          {[
            [18, t('产品', 'Products')],
            [8, t('设备品类', 'Device categories')],
            [operationCount, t('HTTP 操作（契约草案）', 'HTTP operations in the draft API')]
          ].map(([n, title]) => (
            <div key={title}>
              <b className="text-aqua text-5xl md:text-7xl block mb-3">{n}</b>
              {title}
            </div>
          ))}
        </div>
        <blockquote className="text-xl max-w-3xl mx-auto text-slate-300">
          {t(
            '“投放把点位和资产联系起来。同一处点位可以先后使用多批设备，同一台设备也可以在多个点位创造收益。”',
            '“Deployment connects locations to assets. A site can host several generations of equipment, and a device can earn revenue at multiple sites.”'
          )}
        </blockquote>
        <p className="mt-5">— OpenKindo · {t('产品设计目标', 'Product vision')}</p>
      </section>
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="headline">{t('从你的第一台设备开始', 'Start with your first device')}</h2>
        <div className="mt-12">
          <Links page={page} items={devices} />
        </div>
      </section>
    </main>
  )
}

function Sales({ t, en }: Page) {
  const { billing } = useSearch({ strict: false })
  const [project, setProject] = useState('')
  useEffect(() => {
    if (billing === 'monthly') setProject(t('咨询 Pro 月付方案', 'Interested in Pro Monthly'))
    if (billing === 'annual') setProject(t('咨询 Pro 年付方案', 'Interested in Pro Annual'))
  }, [billing, en])
  const [plan, setPlan] = useState('SaaS')
  const email = import.meta.env.VITE_SALES_EMAIL as string | undefined
  const text = plan + '\n' + project
  return (
    <section className="max-w-2xl mx-auto p-6 py-16 grid gap-5">
      <h2 className="text-2xl font-bold">{t('准备项目需求', 'Prepare a project brief')}</h2>
      <label>
        {t('交付方式', 'Delivery model')}
        <select
          className="block mt-2 w-full p-3 border rounded"
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
        >
          {['SaaS', 'PaaS', t('定制扩展', 'Custom extension')].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <label>
        {t('项目说明', 'Project details')}
        <textarea
          value={project}
          onChange={(e) => setProject(e.target.value)}
          className="block mt-2 w-full p-3 border rounded"
          rows={5}
          placeholder={t(
            '业务场景、设备类型、点位数量、接入计划',
            'Use case, device types, site count and integration plans'
          )}
        />
      </label>
      <p>
        {email
          ? t('使用本机邮件客户端联系销售团队。', 'Open your email client to contact sales.')
          : t(
              '预览站尚未配置销售邮箱。可下载需求清单，内容仅保留在本机。',
              'Sales email is not configured on this preview. Download your brief locally.'
            )}
      </p>
      {email && (
        <a
          className="text-cyan-800 font-bold"
          href={
            'mailto:' +
            email +
            '?subject=OpenKindo%20' +
            encodeURIComponent(plan) +
            '&body=' +
            encodeURIComponent(project)
          }
        >
          {t('撰写邮件', 'Compose email')}
          <ArrowUpRight className="inline" />
        </a>
      )}
      <a
        className="inline-flex gap-2 text-cyan-800 font-bold"
        href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
        download={en ? 'OpenKindo-brief.txt' : 'OpenKindo-项目需求.txt'}
      >
        <Download />
        {t('下载需求清单', 'Download brief')}
      </a>
    </section>
  )
}
export function Content(page: Page) {
  const { id, label, en, t, href } = page
  if (id === 'pricing') return <Pricing {...page} />
  const topic = topics[id]
  const info: Record<string, [string, string[]]> = {
    demo: [
      t(
        '跟随一次换电体验 OpenKindo，或直接进入 Sandbox 样例。',
        'Follow a battery swap through OpenKindo or jump into a sandbox example.'
      ),
      demos
    ],
    signup: [
      t(
        '目前处于开发预览阶段，暂未开放自助注册。无需账号即可体验样例。',
        'Self-service registration is not open in developer preview. Explore the sample without an account.'
      ),
      ['demo', 'setup', 'sales']
    ],
    login: [
      t(
        '预览站暂未接入账号服务，可直接进入 Setup 演示。',
        'Sign-in is pending identity integration. Open the Setup demo without an account.'
      ),
      ['setup', 'developers']
    ],
    support: [
      t(
        '从项目指南了解设备接入、查询账单和权限设置。',
        'Find help with devices, invoice queries and permissions.'
      ),
      ['developers/iot', 'developers/tutorials', 'setup', 'sales']
    ],
    status: [
      t(
        '官网、文档和 Setup 样例可浏览。Platform API 尚在规划中，未接入在线服务监控。',
        'The website, docs and Setup samples are available. Platform APIs are planned and live monitoring is not connected.'
      ),
      ['developers/reference', 'support']
    ],
    sales: [
      t(
        '介绍你的设备和点位，梳理接入范围与交付方式。',
        'Describe your fleet, locations and integration needs.'
      ),
      []
    ],
    devices: [
      t(
        '从充电、换电到出行、零售，浏览八类规划中的设备场景。',
        'Explore eight planned device categories across energy, mobility and retail.'
      ),
      devices
    ],
    solutions: [
      t('按使用场景、行业或服务选择解决方案。', 'Explore solutions by use case, industry or service.'),
      []
    ],
    '404': [t('该地址没有对应的页面。', 'This page could not be found.'), ['', 'developers']]
  }
  const [description, items] = info[id] ?? [topic![1][+en], topic![3]]
  const directory = menus.find(([key]) => key === id)
  return (
    <main>
      <section className="inner-hero text-white relative overflow-hidden">
        <Binary />
        <div className="max-w-6xl mx-auto relative px-6 py-20 md:py-25">
          <div className="font-bold text-aqua mb-5 tracking-wider">
            OpenKindo　/　{t('开发预览', 'DEVELOPER PREVIEW')}
          </div>
          <h1 className="headline">{label(id)}</h1>
          <p className="mt-6 text-xl text-slate-200 leading-relaxed max-w-3xl">{description}</p>
          {topic && (
            <Link className="live" to={href('demo')}>
              {t('体验演示', 'Try the live demo')}
              <ChevronRight size={18} />
            </Link>
          )}
        </div>
      </section>
      {id === 'sales' && <Sales {...page} />}
      {id === 'demo' && <Tour page={page} />}
      {topic && (
        <section className="grid md:grid-cols-2 gap-8 items-center max-w-6xl mx-auto px-6 pt-16">
          <div>
            <h2 className="text-3xl font-bold mb-6">{t('业务场景', 'In practice')}</h2>
            <p className="text-xl leading-relaxed">{topic[2][+en]}</p>
          </div>
          {id === 'devices/battery-swap' ? (
            <Illustration index={5} />
          ) : id === 'platform/revenue' ? (
            <Illustration index={3} />
          ) : id === 'platform/locations' ? (
            <Illustration index={2} />
          ) : (
            <div className="illustration">
              <NetworkArt variant={Object.keys(topics).indexOf(id)} />
            </div>
          )}
        </section>
      )}
      {id !== 'sales' && (
        <div className="max-w-6xl mx-auto px-6 py-16">
          {directory ? (
            directory[1].map(([title, keys]) => (
              <section key={title[1]} className="mb-12">
                <h2 className="text-2xl font-bold mb-6">{title[+en]}</h2>
                <Links page={page} items={keys} />
              </section>
            ))
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-6">{t('相关入口', 'Explore further')}</h2>
              <Links page={page} items={items} />
            </>
          )}
        </div>
      )}
    </main>
  )
}
