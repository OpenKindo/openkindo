import test from 'node:test'
import assert from 'node:assert/strict'
import { developerGroups, parsePlatformModuleTable, platformModules } from './platform.mjs'

const matrix = `
## [Data](https://example.org/data)
| 记录 | 已开发 | 一致 | Records | getRecord | 允许读取 |
| 查询 | 待开发 | 修改 | Query | query | 支持筛选 |
| 同步 | 待开发 | 增补 | — | CDC | 订阅变更 |
| 旧接口 | 确认放弃 | — | — | 参考 | 内部原因 |
## [Legacy](https://example.org/legacy)
| 旧协议 | 确认放弃 | — | — | 参考 | 内部原因 |
`
const api = {
  tags: [{ name: 'Records' }, { name: 'Query' }],
  paths: {
    '/records': { get: { operationId: 'getRecord', tags: ['Records'], 'x-kindo-status': 'implemented' } },
    '/query': { get: { operationId: 'query', tags: ['Query'], 'x-kindo-status': 'pending' } }
  }
}
const check = (source, spec = api) => platformModules(parsePlatformModuleTable(source), spec)

test('开发者目录保留已开发与待开发模块，隐藏确认放弃项以及过滤后为空的分组', () => {
  const modules = check(matrix)
  assert.equal(modules.get('旧协议').status, 'abandoned')
  assert.deepEqual(developerGroups(modules), [{
    group: 'Data',
    modules: [
      { name: '记录', status: 'implemented', description: '允许读取' },
      { name: '查询', status: 'pending', description: '支持筛选' },
      { name: '同步', status: 'pending', description: '订阅变更' }
    ]
  }])
})

test('一个操作通过验收时允许模块仍待开发，反向标注会阻止发布', () => {
  const partial = matrix.replace('记录 | 已开发', '记录 | 待开发')
  assert.equal(check(partial).get('记录').status, 'pending')
  assert.throws(() => check(matrix.replace('查询 | 待开发', '查询 | 已开发')), /待开发操作 query/)
})

test('拒绝未知状态与仍在公开契约中的确认放弃项', () => {
  assert.throws(() => check(matrix.replace('同步 | 待开发', '同步 | 未定')), /模块对照实施表/)
  const invalid = structuredClone(api)
  invalid.paths['/query'].get['x-kindo-status'] = 'abandoned'
  assert.throws(() => check(matrix, invalid), /公开契约状态错误 query/)
})
