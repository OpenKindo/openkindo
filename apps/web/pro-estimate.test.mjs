import { test } from 'node:test'
import assert from 'node:assert/strict'
import { estimatePro } from './pro-estimate.ts'

test('同样三台设备使用一年，年付比连续月付节省 5.94 美元', () => {
  assert.deepEqual(estimatePro(3), { monthly: 297, twelveMonths: 3564, annual: 2970, saved: 594 })
})

test('设备数量为空、非正整数或费用溢出时不展示报价', () => {
  for (const devices of [NaN, 0, -1, 2.5, Number.MAX_SAFE_INTEGER]) {
    assert.equal(estimatePro(devices), null)
  }
})
