# OpenKindo 官网与阿里云 OSS 发布

当前是开发预览。官网、Developers 和 Setup 共用一个 React 单页应用，部署在独立域名的根路径。语言由 URL 决定，切换时保留当前页面。开发文档在正式版本发布前共用一份 OpenAPI 草案，Scalar 展示契约原文。

## 本地运行

在仓库根目录使用 Node.js 24 和 pnpm 12。先安装锁定依赖，再按需要运行开发服务器、构建和预览。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

```sh
pnpm verify
pnpm preview
```

开发地址默认为 [localhost:5173](http://localhost:5173/)，构建预览默认为 [localhost:4173](http://localhost:4173/)。端口冲突时以 Vite 输出为准。使用 HTTP 访问，资源从域名根路径加载。

| 页面 | 简体中文 | English |
| --- | --- | --- |
| 首页 | `/` | `/en/` |
| 换电演示 | `/demo/` | `/en/demo/` |
| 开发指南 | `/developers/` | `/developers/en/` |
| 平台模块 | `/developers/platform/` | `/developers/en/platform/` |
| 双 Sandbox 查账 | `/developers/tutorials/` | `/developers/en/tutorials/` |
| API 参考 | `/developers/reference/` | `/developers/en/reference/` |
| 设置与对象管理 | `/setup/` | `/en/setup/` |

- [官网](../../apps/web/) 使用 TanStack Router、i18next、Radix UI、Tailwind CSS 和 Lucide。菜单与产品规划文案在 [catalog.ts](../../apps/web/catalog.ts) 维护。
- [开发文档](../../apps/docs/) 按 Salesforce Platform 模块对照实施表 生成平台目录，隐藏确认放弃项，标出待开发模块。API 参考按操作的 `x-kindo-status` 显示待开发标识。接口与声明来自 `pnpm contract`，构建时复制到 `/developers/downloads/`。更新契约或模块表后重新构建。只有当前预览文档随 Vite 发布，后续版本管理见发布结构。
- [Setup](../../apps/setup/) 和查账教程读取[合成样例](../../examples/invoice-review.json)。不向租户写入数据。注册与登录入口说明当前开放情况。配置公开的环境变量 `VITE_SALES_EMAIL` 后重新构建，销售页可打开访客的邮件客户端。未配置时可下载本地需求清单。不要在 Vite 环境变量中保存密钥。

## 发布静态网站

1. 在 `openkindo-web` Bucket 的「数据管理 → 静态页面」中，将默认首页和默认 404 页都设为 `index.html`，关闭子目录首页，将错误文档响应码设为 `200`。绑定自定义 HTTPS 域名。使用 CDN 时保留 OSS 的路由回退，站点部署在域名根路径。Bucket 位于中国内地时，绑定域名需要完成 ICP 备案。
2. 在本机的 `apps/web/.env.production.local` 或 CI 环境中配置以下变量。地域填写 Bucket 的实际 OSS 地域，本地环境文件已被 Git 忽略。

```dotenv
OSS_REGION=oss-cn-hangzhou
OSS_ACCESS_KEY_ID=
OSS_ACCESS_KEY_SECRET=
```

3. 在仓库根目录运行 `pnpm verify` 检查契约、类型、业务测试和 SPA 构建。运行 `pnpm build` 后，Vite 插件会把 `apps/web/dist/` 上传到 `oss://openkindo-web/`，先上传资源和下载文件，再更新 `index.html`。未配置 OSS 时仅构建。设置 `OSS_DRY_RUN=1` 可在构建后打印上传清单，测试模式可使用占位凭据。
4. 如果 Bucket 曾采用预渲染发布，确认 CDN 和 OSS 上的旧路由首页已清理，避免请求继续命中旧 HTML。发布后检查 HTML、JS、CSS、JSON 的 Content-Type。确认 `/developers/downloads/openapi.json` 返回 JSON，因为缺失的文件也可能返回状态为 200 的 SPA 首页。

## 发布验收

- 分别直达并刷新上表中的页面，确认语言切换、菜单导航和手机抽屉。访问未知路径，确认 SPA 显示 404 页面。OSS 回退的 HTTP 状态码为 200。
- 查账教程切换 Sandbox A 和 B，同一外部编号 INV-42 分别显示 1200 分和 600 分。检查 API 参考的操作目录以及 OpenAPI 和 TypeScript 下载。
- Setup 中进入对象管理器。A 包含复核对象及其字段，B 仅有 Invoice。检查快速查找和权限集。
- 线上页面不需要 Node.js。回滚时重新发布上一次保留的完整静态制品，并刷新 HTML 和契约缓存。

[阿里云 OSS 静态网站托管](https://help.aliyun.com/zh/oss/user-guide/hosting-static-websites) · [vite-plugin-ali-oss](https://github.com/xiaweiss/vite-plugin-ali-oss)
