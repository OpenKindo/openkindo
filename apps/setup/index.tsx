import { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import {
  Settings,
  Search,
  Users,
  KeyRound,
  Boxes,
  Package,
  Building,
  Home,
  BookOpen,
  ChevronRight,
  Database,
  ArrowLeft
} from 'lucide-react'
import fixture from '../../examples/invoice-review.json'

export function Setup({ en, href }: { en: boolean; href: (key: string, en?: boolean) => string }) {
  const [index, select] = useState(0)
  const [view, open] = useState('home')
  const [query, search] = useState('')
  const [object, inspect] = useState('')
  const t = (zh: string, eng: string) => (en ? eng : zh)
  const org = fixture.sandboxes[index]!
  const groups = [
    {
      title: t('管理', 'Administration'),
      items: [
        { id: 'users', name: t('用户', 'Users'), icon: Users },
        { id: 'permissions', name: t('权限集', 'Permission Sets'), icon: KeyRound }
      ]
    },
    {
      title: t('平台工具', 'Platform Tools'),
      items: [
        { id: 'objects', name: t('对象管理器', 'Object Manager'), icon: Boxes },
        { id: 'packages', name: t('已安装的软件包', 'Installed Packages'), icon: Package }
      ]
    },
    {
      title: t('设置', 'Settings'),
      items: [
        { id: 'company', name: t('公司信息', 'Company Information'), icon: Building },
        { id: 'sandboxes', name: 'Sandboxes', icon: Database }
      ]
    }
  ]
  const pages = [
    { id: 'home', name: t('设置主页', 'Setup Home'), icon: Home },
    ...groups.flatMap((g) => g.items)
  ]
  const active = pages.find((p) => p.id === view)!
  function go(key: string) {
    open(key)
    inspect('')
    search('')
  }
  function switchOrg(i: number) {
    select(i)
    inspect('')
  }
  const objects = [
    {
      name: 'Invoice',
      type: t('标准对象', 'Standard object'),
      fields: Object.entries(org.invoice)
        .filter(([key]) => key !== 'attributes')
        .map(([name, value]) => [name, typeof value === 'number' ? 'Integer' : 'String', String(value)])
    }
  ]
  if (org.enabledVersion)
    objects.push({
      name: fixture.package.object.fullName,
      type: t('自定义对象', 'Custom object'),
      fields: fixture.package.object.fields.map((f) => [
        f.fullName,
        f.type,
        f.referenceTo ?? f.values?.join(' / ') ?? '—'
      ])
    })
  const detail = objects.find((o) => o.name === object)
  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase())
  const chooser = (
    <select
      className="rounded border border-slate-300 py-1.5 px-2 bg-white text-sm"
      aria-label="Sandbox"
      value={index}
      onChange={(e) => switchOrg(Number(e.target.value))}
    >
      {fixture.sandboxes.map(({ org }, i) => (
        <option value={i} key={org}>
          Sandbox {org}
        </option>
      ))}
    </select>
  )
  return (
    <div className="min-h-screen bg-[#eef3fa] text-[#16325c] text-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3">
        <a href={href('')} className="flex gap-2 items-center tracking-widest font-extrabold text-xl">
          <img src="/kindo.svg" width="32" alt="" />
          OpenKindo
        </a>
        <div className="flex gap-4 items-center">
          {chooser}
          <a href={href('developers')} aria-label={t('开发文档', 'Documentation')}>
            <BookOpen size={20} />
          </a>
          <a href={href('setup', !en)}>{t('EN', '中文')}</a>
        </div>
      </header>
      <Tabs.Root value={view === 'objects' ? 'objects' : 'home'} onValueChange={go}>
        <div className="bg-white border-b-[3px] border-blue-600 flex items-center gap-2 sm:gap-5 px-3 sm:px-4">
          <strong className="text-lg flex items-center gap-2">
            <Settings className="text-blue-600" />
            Setup
          </strong>
          <Tabs.List className="flex">
            {['home', 'objects'].map((key, i) => (
              <Tabs.Trigger
                key={key}
                value={key}
                onClick={() => go(key)}
                className="px-2 sm:px-4 py-3 hover:bg-slate-100 data-[state=active]:bg-blue-50 data-[state=active]:font-bold"
              >
                {i ? pages.find((p) => p.id === 'objects')!.name : t('主页', 'Home')}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </div>
        <div className="bg-[#07579c] text-white px-5 py-2 text-center">
          {t(
            '演示环境 · 仅显示项目样例，未连接真实组织。',
            'Demo environment · Sample data only. No live organization connected.'
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[255px_minmax(0,1fr)]">
          <aside className="min-w-0 bg-white md:min-h-[82vh] border-r border-gray-200 p-4">
            <label className="flex gap-2 border rounded border-slate-400 items-center p-2">
              <Search size={17} />
              <input
                className="min-w-0 w-full"
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder={t('快速查找', 'Quick Find')}
              />
            </label>
            <div className="max-md:flex max-md:gap-2 max-md:overflow-x-auto">
              {groups.map((group) => (
                <div key={group.title} className="max-md:flex">
                  <h2 className="max-md:hidden font-bold mt-5 mb-2">{group.title}</h2>
                  {group.items
                    .filter((p) => matches(p.name) || matches(p.id))
                    .map((p) => (
                      <button
                        className="flex items-center whitespace-nowrap px-3 gap-2 w-full rounded py-2 hover:bg-slate-100 aria-[current=page]:bg-blue-100"
                        aria-current={p.id === view ? 'page' : undefined}
                        key={p.id}
                        onClick={() => go(p.id)}
                      >
                        <p.icon size={16} />
                        {p.name}
                      </button>
                    ))}
                </div>
              ))}
              {!pages.slice(1).some((p) => matches(p.name) || matches(p.id)) && (
                <p className="p-2">{t('未找到设置项', 'No results')}</p>
              )}
            </div>
          </aside>
          <main className="p-4 lg:p-7 min-w-0">
            <div className="shadow-sm border border-gray-200 p-5 rounded-lg bg-white flex items-center gap-4 mb-5">
              <div className="p-3 bg-[#647cad] text-white rounded">
                <active.icon />
              </div>
              <div>
                <div className="text-xs tracking-widest">SETUP　/　Sandbox {org.org}</div>
                <h1 className="text-2xl font-bold">{active.name}</h1>
              </div>
            </div>
            <Tabs.Content value="home">
              {view === 'home' && (
                <>
                  <div className="grid sm:grid-cols-3 gap-4 mb-5">
                    {pages.slice(1, 4).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => go(p.id)}
                        className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm text-left hover:border-blue-500"
                      >
                        <p.icon className="text-blue-600 mb-4" size={30} />
                        <b className="flex justify-between">
                          {p.name}
                          <ChevronRight size={17} />
                        </b>
                      </button>
                    ))}
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h2 className="text-lg font-bold">{t('组织概览', 'Organization overview')}</h2>
                    <Table
                      labels={[
                        'Org',
                        t('应用', 'Application'),
                        t('用户', 'Users'),
                        t('复核包版本', 'Review version')
                      ]}
                      rows={[[org.org, org.app, org.users.length, org.enabledVersion ?? '—']]}
                    />
                    <a
                      className="text-blue-700 inline-flex gap-1 items-center mt-6"
                      href={href('developers/tutorials')}
                    >
                      {t('查看双 Sandbox 查账教程', 'Two-sandbox tutorial')}
                      <ChevronRight size={16} />
                    </a>
                  </div>
                </>
              )}
              {view === 'users' && (
                <Table
                  labels={[
                    t('用户名', 'Username'),
                    t('权限数量', 'Permissions'),
                    t('隐藏字段', 'Hidden fields')
                  ]}
                  rows={org.users.map((u) => [
                    u.id,
                    u.permissions.length,
                    ('hiddenFields' in u && u.hiddenFields?.join(', ')) || '—'
                  ])}
                />
              )}
              {view === 'permissions' && (
                <Table
                  labels={[t('权限', 'Permission'), t('分配给', 'Assigned to')]}
                  rows={Array.from(new Set(org.users.flatMap((u) => u.permissions))).map((perm) => [
                    perm,
                    org.users
                      .filter((u) => u.permissions.includes(perm))
                      .map((u) => u.id)
                      .join(', ')
                  ])}
                />
              )}
              {view === 'packages' &&
                (org.enabledVersion ? (
                  <Table
                    labels={[t('命名空间', 'Namespace'), t('版本', 'Version'), t('依赖', 'Dependencies')]}
                    rows={[
                      [fixture.package.namespace, org.enabledVersion, fixture.package.requires.join(', ')]
                    ]}
                  />
                ) : (
                  <p className="bg-white p-5">{t('当前环境未安装扩展包。', 'No package installed here.')}</p>
                ))}
              {view === 'company' && (
                <Table
                  labels={['Org', t('类型', 'Type'), t('应用', 'App')]}
                  rows={[[org.org, 'Sandbox', org.app]]}
                />
              )}
              {view === 'sandboxes' && (
                <Table
                  labels={['Sandbox', t('应用', 'App'), t('操作', 'Action')]}
                  rows={fixture.sandboxes.map((s, i) => [
                    s.org,
                    s.app,
                    i === index ? (
                      t('当前', 'Current')
                    ) : (
                      <button className="text-blue-700" onClick={() => switchOrg(i)}>
                        {t('切换', 'Switch')}
                      </button>
                    )
                  ])}
                />
              )}
            </Tabs.Content>
            <Tabs.Content value="objects">
              {detail ? (
                <>
                  <button className="flex items-center gap-1 text-blue-700" onClick={() => inspect('')}>
                    <ArrowLeft size={16} />
                    {active.name}
                  </button>
                  <h2 className="font-bold my-4 break-all">
                    {detail.name}　/　{t('字段和关系', 'Fields & Relationships')}
                  </h2>
                  <Table
                    labels={['API Name', t('数据类型', 'Data type'), t('样例或约束', 'Sample or constraint')]}
                    rows={detail.fields}
                  />
                </>
              ) : (
                <Table
                  labels={['API Name', t('类型', 'Type'), t('字段数', 'Fields')]}
                  rows={objects.map((o) => [
                    <button className="text-blue-700 hover:underline" onClick={() => inspect(o.name)}>
                      {o.name}
                    </button>,
                    o.type,
                    o.fields.length
                  ])}
                />
              )}
            </Tabs.Content>
          </main>
        </div>
      </Tabs.Root>
    </div>
  )
}
function Table({ labels, rows }: { labels: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-4 overflow-auto rounded border border-slate-200 bg-white">
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-slate-100">
          <tr>
            {labels.map((l) => (
              <th key={l} className="p-3">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-slate-200">
              {r.map((cell, j) => (
                <td key={j} className="p-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
