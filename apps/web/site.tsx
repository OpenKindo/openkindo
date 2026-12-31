import { useEffect } from 'react'
import {
  createRootRoute,
  createRoute,
  createRouter,
  useLocation
} from '@tanstack/react-router'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { Docs } from '@kindo/docs'
import { Setup } from '@kindo/setup'
import { titles } from './catalog'
import { Header, Footer } from './navigation'
import { Home, Content } from './pages'

const resources = {
  zh: {
    translation: {
      news: 'OpenKindo 开发者预览现已开放，查看双 Sandbox 查账示例',
      platform: '平台',
      devices: '支持的设备',
      solutions: '解决方案',
      developers: '开发者',
      pricing: '定价',
      demo: '体验演示',
      sales: '联系销售',
      live: '立即体验在线演示',
      all: '查看全部',
      menu: '菜单',
      close: '关闭',
      latest: '最新动态',
      more: '了解更多',
      related: '相关内容',
      home: '返回首页'
    }
  },
  en: {
    translation: {
      news: 'OpenKindo developer preview is here. Explore the two-sandbox tutorial.',
      platform: 'Platform',
      devices: 'Supported devices',
      solutions: 'Solutions',
      developers: 'Developers',
      pricing: 'Pricing',
      demo: 'Try demo',
      sales: 'Contact sales',
      live: 'Try the live demo',
      all: 'View all',
      menu: 'Menu',
      close: 'Close',
      latest: 'Latest',
      more: 'Learn more',
      related: 'Related content',
      home: 'Back to home'
    }
  }
}
function locale(lng: string) {
  const instance = createInstance()
  void instance.init({
    lng,
    resources,
    initAsync: false,
    fallbackLng: 'zh',
    interpolation: { escapeValue: false }
  })
  return instance
}
const translations = { zh: locale('zh'), en: locale('en') }
function url(id: string, en: boolean) {
  const parts = id ? id.split('/') : []
  if (en) parts.splice(parts[0] === 'developers' ? 1 : 0, 0, 'en')
  return '/' + parts.map((p) => p + '/').join('')
}
const routes = new Map(
  Object.keys(titles).flatMap((id) =>
    (id === '404' ? [false] : [false, true]).map((en) => [url(id, en), { id, en }] as const)
  )
)
function resolvePage(path: string) {
  path = path.replace(/index\.html$/, '')
  const { id, en } = routes.get(path.endsWith('/') ? path : path + '/') ?? { id: '404', en: false }
  const label = (key: string) => titles[key]![+en]!
  return {
    id,
    en,
    lang: en ? 'en' : 'zh-CN',
    href: (key: string, english = en) => url(key, english),
    label,
    title: label(id) + ' · OpenKindo',
    t: (zh: string, eng: string) => (en ? eng : zh)
  }
}
export type Page = ReturnType<typeof resolvePage>
function Site() {
  const pathname = useLocation({ select: (l) => l.pathname })
  const page = resolvePage(pathname)
  const { id, en } = page
  useEffect(() => {
    document.documentElement.lang = page.lang
    document.title = page.title
  }, [pathname])
  return (
    <I18nextProvider i18n={translations[en ? 'en' : 'zh']} key={pathname}>
      {id === 'setup' ? (
        <Setup {...page} />
      ) : (
        <>
          <Header {...page} />
          {id.startsWith('developers') ? <Docs {...page} /> : id ? <Content {...page} /> : <Home {...page} />}
          {id !== 'developers/reference' && <Footer {...page} />}
        </>
      )}
    </I18nextProvider>
  )
}
export async function siteRouter() {
  const root = createRootRoute({ notFoundComponent: Site })
  const children = [...routes.keys()].map((route) =>
    createRoute({ getParentRoute: () => root, path: route, component: Site })
  )
  const fallback = createRoute({ getParentRoute: () => root, path: '$', component: Site })
  const router = createRouter({
    routeTree: root.addChildren([...children, fallback]),
    trailingSlash: 'always',
    scrollRestoration: true
  })
  await router.load()
  return router
}
