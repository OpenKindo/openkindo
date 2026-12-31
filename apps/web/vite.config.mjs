import { defineConfig } from 'vite'
import { developerGroups, loadPlatformModules } from '../../tools/platform.mjs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'

// 仅发布选定的文档内容和契约制品。
const dir = 'public/developers/downloads'
mkdirSync(dir, { recursive: true })
for (const file of ['openapi.json', 'client.d.ts', 'scalar.js']) {
  copyFileSync('../../target/kindo/' + file, dir + '/' + file)
}
const spec = JSON.parse(readFileSync(dir + '/openapi.json', 'utf8'))
const requests = Object.fromEntries(
  Object.entries(spec.paths)
    .filter(([, item]) => ['describeSObject', 'getSObjectByExternalId', 'query'].includes(item.get?.operationId))
    .map(([path, item]) => [
      item.get.operationId,
      'GET ' + path.replace('{sObject}', 'Invoice').replace('{fieldName}', 'ExternalId__c')
    ])
)
const invoiceSql = spec.paths['/services/data/v1/query'].get.parameters.find(p => p.name === 'q')?.example
const groups = developerGroups(loadPlatformModules(spec))
const operations = Object.values(spec.paths).flatMap(Object.values).filter(op => op.operationId)
const pending = operations.filter(op => op['x-kindo-status'] === 'pending').length
if (!groups.length || !requests.describeSObject || !requests.getSObjectByExternalId || !requests.query || !invoiceSql)
  throw Error('请检查 Platform 模块表与查账操作')
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'react', test: /[\\/]node_modules[\\/]react(-dom)?[\\/]/ }] }
      }
    }
  },
  define: {
    __GUIDE__: JSON.stringify({ groups, requests, invoiceSql, version: spec.info.version, pending, implemented: operations.length - pending })
  }
})
