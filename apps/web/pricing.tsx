import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { estimatePro } from './pro-estimate'
import type { Page } from './site'

const unit = estimatePro(1)!
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usd = (cents: number) => dollars.format(cents / 100)
const container = 'mx-auto max-w-[1520px] px-[3%] max-sm:px-5'
const heading = 'text-3xl font-bold tracking-tight'

function Estimator({ t }: Pick<Page, 't'>) {
  const [count, setCount] = useState('10')
  const quote = estimatePro(Number(count))
  const charges = [
    [t('每月支付', 'Monthly payment'), quote?.monthly],
    [t('月付 12 个月合计', '12 monthly payments'), quote?.twelveMonths],
    [t('年付一次合计', 'One annual payment'), quote?.annual],
    [t('年付可节省', 'Annual savings'), quote?.saved]
  ] as const
  return (
    <section id="estimate" className="bg-[#00334f] text-white py-14 scroll-mt-20">
      <div className={container + ' grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-16 items-center'}>
        <div>
          <h2 className={heading + ' text-aqua'}>{t('Pro 费用试算', 'Estimate your Pro costs')}</h2>
          <p className="mt-4 leading-relaxed">
            {t(
              '假设设备数量全年不变，对比两种付款方式的全年费用。',
              'Compare both options for a full year with the same number of devices.'
            )}
          </p>
          <label className="mt-6 flex items-center gap-4 font-semibold">
            {t('设备数量', 'Devices')}
            <input
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              aria-invalid={!quote}
              aria-describedby={!quote ? 'count-error' : undefined}
              className="w-36 rounded-lg bg-white text-ink text-lg px-4 py-2 tabular-nums"
            />
          </label>
          {!quote && (
            <p id="count-error" role="alert" className="mt-3">
              {t('请输入有效的正整数设备数量。', 'Enter a valid whole number of devices greater than zero.')}
            </p>
          )}
        </div>
        <dl
          aria-live="polite"
          aria-atomic="true"
          className="bg-[#00466b] rounded-2xl px-6 sm:px-10 py-6 divide-y divide-white/15"
        >
          {charges.map(([label, cents]) => (
            <div
              className="py-3 flex justify-between gap-2 flex-wrap last:text-aqua last:font-bold"
              key={label}
            >
              <dt>{label}</dt>
              <dd className="tabular-nums">{cents === undefined ? '—' : usd(cents)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Pricing({ t, href }: Page) {
  const plans = [
    {
      name: t('免费版', 'Free'),
      description: t('适合初次体验与原型验证', 'For exploration and prototyping'),
      price: '$0',
      unit: t('免费使用', 'Free of charge'),
      features: [
        t('设备接入指南与 API 参考', 'Integration guides and API reference'),
        t('双 Sandbox 示例环境', 'Two sample sandboxes')
      ],
      link: 'developers',
      learn: t('查看开发文档', 'Explore the docs'),
      action: t('免费体验', 'Try for free'),
      destination: 'demo',
      uses: [
        t('了解设备从接入到计费的流程', 'Explore the device-to-billing workflow'),
        t('使用样例验证权限与数据隔离', 'Check permissions with sample data')
      ]
    },
    {
      name: t('Pro 月付', 'Pro Monthly'),
      description: t('适合试点项目与分批投放', 'For pilots and phased deployments'),
      price: usd(unit.monthly),
      unit: t('USD / 台 / 月', 'USD / device / month'),
      features: [
        t('设备、点位与资产管理', 'Device, location and asset management'),
        t('服务运营与计费', 'Service operations and billing')
      ],
      link: 'platform',
      learn: t('了解平台', 'Explore the platform'),
      billing: 'monthly',
      action: t('咨询月付方案', 'Contact sales'),
      destination: 'sales',
      uses: [
        t('新门店投放首批设备', 'Launch devices at a new location'),
        t('短期活动或季节性运营', 'Run seasonal or short-term projects')
      ]
    },
    {
      name: t('Pro 年付', 'Pro Annual'),
      description: t('适合长期运营与规模化部署', 'For long-term deployments at scale'),
      price: usd(unit.annual),
      unit: t('USD / 台 / 年', 'USD / device / year'),
      features: [
        t('与 Pro 月付相同的全部功能', 'All the features of Pro Monthly'),
        t('每台设备每年节省 ' + usd(unit.saved), 'Save ' + usd(unit.saved) + ' per device each year')
      ],
      link: 'platform',
      learn: t('了解平台', 'Explore the platform'),
      billing: 'annual',
      action: t('咨询年付方案', 'Contact sales'),
      destination: 'sales',
      uses: [
        t('持续运营充电站和换电柜', 'Operate charging and swap stations year-round'),
        t('为稳定的设备规模制定年度预算', 'Plan annual costs for a stable fleet')
      ],
      highlight: t('年付省 2 个月费用', 'Save 2 months')
    }
  ]
  const included = [
    [
      'developers/iot',
      t('设备接入', 'Device integration'),
      t(
        '了解如何绑定设备身份、接收遥测并核对指令回执。',
        'Map device identities, read telemetry and reconcile command receipts.'
      )
    ],
    [
      'developers/reference',
      t('API 参考', 'API reference'),
      t(
        '浏览开放接口草案，下载 OpenAPI 和 TypeScript 类型。',
        'Browse the API draft and download OpenAPI and TypeScript definitions.'
      )
    ],
    [
      'developers/tutorials',
      t('Sandbox 教程', 'Sandbox tutorial'),
      t(
        '用同一个账单编号，在两个隔离的环境中查账。',
        'Look up the same invoice ID in two isolated environments.'
      )
    ],
    [
      'setup',
      t('Setup 演示', 'Setup demo'),
      t(
        '查看用户、权限集、对象字段与扩展包。',
        'Inspect users, permission sets, object fields and installed packages.'
      )
    ]
  ] as const
  return (
    <main>
      <section className="pricing-hero text-white">
        <div className={container + ' py-14 md:pt-14 md:pb-22'}>
          <h1 className="text-5xl md:text-[56px] leading-tight font-bold">{t('定价', 'Pricing')}</h1>
          <p className="mt-2 text-lg md:text-xl font-medium leading-relaxed">
            {t('从免费版开始，按设备数量付费。', 'Start for free and scale with your fleet.')}
            <br />
            {t('Pro 支持月付和年付。', 'Choose monthly or annual Pro billing.')}
          </p>
        </div>
      </section>
      <div className={container + ' pt-10 md:pt-17 pb-16'}>
        <div className="grid md:grid-cols-3 gap-x-6 gap-y-6 md:gap-y-0 lg:gap-x-8">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className="rounded-2xl overflow-hidden md:grid md:grid-rows-subgrid md:row-span-10 bg-[#e8ebf0] shadow-[0_4px_14px_#0003]"
            >
              <div className="p-6 md:p-5 lg:p-6 xl:p-8 md:grid md:grid-rows-subgrid md:row-span-9">
                <h2 className="text-2xl font-bold text-black">{plan.name}</h2>
                <p className="mt-1 text-slate-600">{plan.description}</p>
                <p className="mt-5 flex items-baseline content-start gap-x-2 flex-wrap">
                  <strong className="text-[32px] font-bold tracking-tight text-[#138bd0]">
                    {plan.price}
                  </strong>
                  <span className="text-sm text-slate-600">{plan.unit}</span>
                </p>
                <h3 className="mt-4 font-bold">{t('包含内容', 'Includes')}</h3>
                <ul className="mt-1 pl-3 text-slate-600 leading-7">
                  {plan.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  to={href(plan.link)}
                  className="pl-3 text-sm text-[#00788c] hover:underline font-semibold"
                >
                  {plan.learn}
                </Link>
                <div className="text-center my-6">
                  <Link
                    className="inline-flex items-center justify-center gap-2 rounded-full nav-dark text-white text-sm lg:text-base px-4 lg:px-6 min-h-11 py-2 font-semibold shadow-md hover:text-aqua"
                    to={href(plan.destination)}
                    search={plan.billing ? { billing: plan.billing } : undefined}
                  >
                    {plan.action}
                    <ChevronRight size={16} />
                  </Link>
                </div>
                <h3 className="font-bold">{t('适用场景', 'Great for')}</h3>
                <ul className="mt-2 space-y-2 text-slate-600 text-[15px]">
                  {plan.uses.map((use) => (
                    <li key={use} className="flex gap-2">
                      <ArrowRight size={15} className="mt-1 shrink-0 text-slate-500" />
                      {use}
                    </li>
                  ))}
                </ul>
              </div>
              {plan.highlight && (
                <div className="bg-[#007f8f] text-center text-white font-bold py-4">{plan.highlight}</div>
              )}
            </article>
          ))}
        </div>
        <h2 className={heading + ' mt-16 mb-10'}>{t('所有方案均包含', 'Included in every plan')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {included.map(([path, title, copy]) => (
            <Link to={href(path)} key={path} className="group">
              <h3 className="text-xl font-bold text-[#008da3] border-l-2 border-cyan-500 pl-4 group-hover:underline">
                {title}
              </h3>
              <p className="mt-3 pl-4 leading-relaxed">{copy}</p>
            </Link>
          ))}
        </div>
      </div>
      <Estimator t={t} />
      <section className={container + ' py-16'}>
        <h2 className={heading + ' mb-7'}>{t('方案对比', 'Plan comparison')}</h2>
        <table className="text-center table-fixed w-full max-sm:text-sm">
          <thead>
            <tr>
              {[t('计费项目', 'Billing'), ...plans.map((plan) => plan.name)].map((name) => (
                <th
                  key={name}
                  scope="col"
                  className="p-2 sm:p-4 bg-[#50778d] text-white first:rounded-l-lg last:rounded-r-lg first:text-left"
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              [t('付款周期', 'Frequency'), t('免费', 'Free'), t('每月', 'Monthly'), t('每年', 'Yearly')],
              [t('每台每年合计', 'Yearly cost per device'), '$0', usd(unit.twelveMonths), usd(unit.annual)],
              [t('每台年付节省', 'Annual savings per device'), '—', '—', usd(unit.saved)]
            ].map(([name, ...values]) => (
              <tr key={name} className="border-b border-slate-200">
                <th scope="row" className="text-left p-2 sm:p-4">
                  {name}
                </th>
                {values.map((value, i) => (
                  <td key={i} className="bg-slate-50 py-4 tabular-nums">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-slate-600 mt-6">
          {t(
            '价格以美元计。当前为开发预览，暂未开放在线订购。',
            'All prices in USD. Online checkout is unavailable during developer preview.'
          )}
        </p>
      </section>
    </main>
  )
}
