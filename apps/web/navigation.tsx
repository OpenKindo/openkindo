import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import * as Nav from '@radix-ui/react-navigation-menu'
import * as Dialog from '@radix-ui/react-dialog'
import { ChevronRight, Menu, UserRound, X, Globe2 } from 'lucide-react'
import { menus, topics } from './catalog'
import type { Page } from './site'

function Brand({ home }: { home: string }) {
  return (
    <Link
      to={home}
      className="inline-flex items-center gap-2 text-[21px] sm:text-[26px] font-extrabold tracking-[.11em] text-white"
    >
      <img src="/kindo.svg" width="36" height="36" alt="" />
      OpenKindo
    </Link>
  )
}

function Mega({ groups, page, section }: { groups: (typeof menus)[number][1]; page: Page; section: string }) {
  const [index, setIndex] = useState(0)
  const { t } = useTranslation()
  const { href, label, en } = page
  return (
    <div className="grid grid-cols-[34%_1fr] max-w-6xl mx-auto text-ink">
      <div className="bg-slate-50 p-6">
        {groups.map(([title], i) => (
          <button
            key={title[1]}
            className="flex items-center justify-between p-4 text-left w-full font-semibold rounded-md aria-pressed:bg-white aria-pressed:text-cyan-700 aria-pressed:shadow-sm"
            onFocus={() => setIndex(i)}
            onMouseEnter={() => setIndex(i)}
            onClick={() => setIndex(i)}
            aria-pressed={index === i}
          >
            {title[+en]}
            <ChevronRight size={16} />
          </button>
        ))}
        <Link className="inline-flex gap-2 items-center p-4 text-cyan-700" to={href(section)}>
          {t('all')}
          <ChevronRight size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 content-start p-8">
        {groups[index]![1].map((key) => (
          <Nav.Link asChild key={key}>
            <Link to={href(key)} className="p-3 rounded-lg hover:bg-cyan-50">
              <b>{label(key)}</b>
              <div className="mt-1 text-sm text-slate-600">
                {topics[key]?.[1][+en] ??
                  (key === 'setup'
                    ? 'OpenKindo Setup'
                    : section === 'developers'
                      ? 'OpenKindo Developers'
                      : 'OpenKindo Platform')}
              </div>
            </Link>
          </Nav.Link>
        ))}
      </div>
    </div>
  )
}

export function Header(page: Page) {
  const { id, en, href, label } = page
  const { t } = useTranslation()
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const scroll = () => setPinned(window.scrollY > 39)
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  const language =
    id === '404' ? null : (
      <Link className="flex items-center gap-1 hover:text-aqua" to={href(id, !en)} lang={en ? 'zh-CN' : 'en'}>
        <Globe2 size={15} />
        {en ? '中文' : 'EN'}
      </Link>
    )
  return (
    <>
      <div className="utility bg-black border-b border-white/20 text-white relative h-10 items-center justify-center flex px-4">
        <Link
          to={href('developers/tutorials')}
          className="text-[#8da1b6] hover:text-white text-xs lg:text-[15px] max-sm:truncate max-lg:mr-auto max-lg:pr-4"
        >
          {t('news')}
        </Link>
        <div className="flex items-center gap-5 text-sm lg:absolute right-[3%] shrink-0">
          <div className="hidden lg:flex items-center gap-5">
            {['status', 'support'].map((k) => (
              <Link key={k} to={href(k)}>
                {label(k)}
              </Link>
            ))}
            <span className="flex items-center gap-1">
              <UserRound size={13} fill="white" />
              <Link to={href('signup')}>{label('signup')}</Link>
              <span className="px-1">|</span>
              <Link className="text-aqua" to={href('login')}>
                {label('login')}
              </Link>
            </span>
          </div>
          {language}
        </div>
      </div>
      <header
        className={
          'sticky top-0 z-30 text-white ' +
          (pinned || (id && id !== 'pricing') ? 'nav-dark' : 'bg-transparent')
        }
      >
        <div className="max-w-[1520px] mx-auto px-[3%] h-17 lg:h-21 flex justify-between items-center gap-4">
          <Brand home={href('')} />
          <Nav.Root delayDuration={80} className="hidden min-[1160px]:block">
            <Nav.List className="flex gap-[clamp(18px,3vw,50px)] items-center font-semibold">
              {menus.map(([section, groups]) => (
                <Nav.Item key={section}>
                  <Nav.Trigger className="group flex whitespace-nowrap gap-2 items-center py-7 hover:text-aqua">
                    {t(section)}
                    <span className="triangle group-data-[state=open]:rotate-180" />
                  </Nav.Trigger>
                  <Nav.Content className="absolute left-0 top-full w-full bg-white shadow-xl font-normal max-h-[75vh] overflow-y-auto">
                    <Mega groups={groups} page={page} section={section} />
                  </Nav.Content>
                </Nav.Item>
              ))}
              <Nav.Item>
                <Link className="hover:text-aqua" to={href('pricing')}>
                  {t('pricing')}
                </Link>
              </Nav.Item>
            </Nav.List>
          </Nav.Root>
          <div className="flex items-center gap-5 font-medium">
            <Link className="text-aqua max-sm:hidden hover:text-white" to={href('demo')}>
              {t('demo')}
            </Link>
            <Link
              className="text-[#012e4a] bg-white hover:bg-aqua px-3 sm:px-5 py-2 rounded-full text-sm"
              to={href('sales')}
            >
              {t('sales')}
            </Link>
            <Dialog.Root>
              <Dialog.Trigger aria-label={t('menu')} className="min-[1160px]:hidden">
                <Menu />
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
                <Dialog.Content className="fixed z-50 inset-y-0 right-0 bg-white w-full max-w-md p-6 overflow-auto text-ink">
                  <Dialog.Title className="font-bold text-xl flex justify-between">
                    OpenKindo
                    <Dialog.Close aria-label={t('close')}>
                      <X />
                    </Dialog.Close>
                  </Dialog.Title>
                  {menus.map(([section, groups]) => (
                    <details className="border-b border-gray-200 py-4" key={section}>
                      <summary className="font-bold cursor-pointer">{t(section)}</summary>
                      <Link className="block pt-3 text-cyan-700" to={href(section)}>
                        {t('all')}
                      </Link>
                      {groups.map(([name, items]) => (
                        <div key={name[1]}>
                          <h3 className="font-bold mt-5 text-slate-500">{name[+en]}</h3>
                          {items.map((k) => (
                            <Link className="block py-2" key={k} to={href(k)}>
                              {label(k)}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </details>
                  ))}
                  {['pricing', 'demo', 'sales', 'setup', 'support', 'status', 'signup', 'login'].map((k) => (
                    <Link className="block py-3" key={k} to={href(k)}>
                      {label(k)}
                    </Link>
                  ))}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>
    </>
  )
}
export function Footer({ href, label }: Page) {
  const { t } = useTranslation()
  return (
    <footer className="bg-[#001421] text-white">
      <div className="max-w-[1440px] mx-auto px-[5%] py-16 grid gap-9 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <div>
          <Brand home={href('')} />
          <p className="text-slate-400 mt-4 text-sm">© OpenKindo</p>
          {['pricing', 'setup', 'support', 'sales'].map((k) => (
            <Link className="block mt-3 hover:text-aqua" key={k} to={href(k)}>
              {label(k)}
            </Link>
          ))}
        </div>
        {menus.map(([section, groups]) => (
          <div key={section}>
            <Link to={href(section)} className="font-bold text-lg">
              {t(section)}
            </Link>
            {groups
              .flatMap(([, items]) => items)
              .map((k) => (
                <Link className="block mt-3 text-slate-300 hover:text-aqua text-sm" key={k} to={href(k)}>
                  {label(k)}
                </Link>
              ))}
          </div>
        ))}
      </div>
    </footer>
  )
}
