import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const dir = 'target/kindo'
mkdirSync(dir, { recursive: true })
copyFileSync('node_modules/@scalar/api-reference/dist/browser/standalone.js', dir + '/scalar.js')
copyFileSync('contracts/generated/openapi.json', dir + '/openapi.json')
copyFileSync('target/types/generated/client.d.ts', dir + '/client.d.ts')
const api = JSON.parse(readFileSync(dir + '/openapi.json', 'utf8'))
const operations = Object.values(api.paths).flatMap(Object.values).filter(o => o.operationId)
const pending = operations.filter(o => o['x-kindo-status'] === 'pending').length
const implemented = operations.length - pending
const extensions = operations.filter(o => o['x-kindo-extension'])
const variants = Object.values(api['x-salesforce-path-variants']).flatMap(Object.values).filter(o => o.operationId)
const version = api.info.version.split('.')[0]
// 标识只用于 Scalar 展示，下载的契约和 SDK 保留原始名称。
for (const op of [...operations, ...variants]) {
  if (op['x-kindo-status'] === 'pending') op.summary = '【待开发】' + (op.summary || op.operationId)
}
const spec = JSON.stringify(api).replaceAll('<', '\\u003c')
writeFileSync(dir + '/index.html', `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenKindo Platform · 接口评审</title>
<style>
body{margin:0} #review{font:14px/1.6 system-ui;background:#10273e;color:white;padding:12px 4vw}
#review nav{display:flex;gap:20px;align-items:center;flex-wrap:wrap}
#review a{color:#9ae3ff} #review summary{cursor:pointer} #review details{margin-top:9px}
#review pre{overflow:auto;background:#081c30;color:#d6f8ee;padding:12px}
#review select{padding:4px 12px;border-radius:5px} #review strong{margin-right:auto}
</style>
<header id="review"><nav><strong>OpenKindo Platform　v${version}</strong>
<a href="?view=all">全部 ${operations.length}</a>
${implemented ? '<a href="?view=implemented">已开发 ' + implemented + '</a>' : '<span>已开发 0</span>'}
${pending ? '<a href="?view=pending">待开发 ' + pending + '</a>' : '<span>待开发 0</span>'}
<a href="?view=extensions">Metadata 扩展 ${extensions.length}</a>
<a href="?view=variants">同路径变体 ${variants.length}</a>
<a download href="./openapi.json">下载完整 OpenAPI</a><a download href="./client.d.ts">下载类型声明</a></nav>
<details><summary>双 Sandbox 查账 · 合成响应</summary>
<p>先通过 Describe 检查字段权限，再按 ExternalId__c 查询 INV-42。切换授权后对照 OutstandingMinor__c（分）。</p>
<select aria-label="选择 Sandbox" id="sandbox"><option value="sandboxA">Sandbox A</option><option value="sandboxB">Sandbox B</option></select>
<pre id="record"></pre></details></header>
<div id="app"></div><script src="./scalar.js"></script>
<script>
const spec = ${spec}
const operations = Object.values(spec.paths).flatMap(Object.values).filter(o=>o.operationId)
const examples = operations.find(op=>op.operationId==='getSObjectByExternalId').responses[200].content['application/json'].examples
const picker = document.getElementById('sandbox')
picker.onchange = () => document.getElementById('record').textContent = JSON.stringify(examples[picker.value].value,null,2)
picker.onchange()
const view = new URLSearchParams(location.search).get('view')
if (view === 'variants') {
  spec.info.title += ' · 同路径变体'
  spec.info.description = '关系遍历和 Blob 与外部 ID 使用相同的路径形状。变体单独评审，未生成独立 SDK 方法。'
  spec.paths = spec['x-salesforce-path-variants']
  spec.tags = spec.tags.filter(t=>['sObjects','Files'].includes(t.name))
} else if (['pending', 'implemented', 'extensions'].includes(view)) {
  spec.info.title += ' · ' + {pending:'待开发', implemented:'已开发', extensions:'Metadata REST 扩展'}[view]
  const tags = new Set()
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(item)) {
      if (!op.operationId) continue
      const keep = view === 'extensions' ? op['x-kindo-extension'] : op['x-kindo-status'] === view
      if (!keep) delete item[method]
      else tags.add(op.tags[0])
    }
    if (!Object.values(item).some(o=>o.operationId)) delete spec.paths[path]
  }
  spec.tags = spec.tags.filter(t=>tags.has(t.name))
}
delete spec['x-salesforce-path-variants']
Scalar.createApiReference('#app', {content:spec, hideTestRequestButton:true, hideDownloadButton:true, withDefaultFonts:false, telemetry:false})
</script></html>`)
