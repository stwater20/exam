import test from 'node:test'
import assert from 'node:assert/strict'
import {
  basic,
  ready,
  inspect,
  advance,
  adjust,
  toggle,
  duration,
  nextTime,
  minute,
  milestones,
} from '../src/time.js'
test('倒數不提早歸零，碼錶不進位', () => {
  assert.equal(duration(1), '00:01')
  assert.equal(duration(999, false), '00:00')
  assert.equal(duration(90 * minute), '01:30:00')
  assert.equal(duration(-1), '00:00')
})
test('暫停期間不扣時，重整後仍依絕對時間更新', () => {
  const t = ready(basic(8000), 1000)
  const stopped = toggle(t, 3000)
  assert.equal(inspect(stopped, 40000).left, 6000)
  const restarted = toggle(stopped, 40000)
  assert.equal(inspect(JSON.parse(JSON.stringify(restarted)), 45000).left, 1000)
  assert.equal(inspect(restarted, 46000).done, true)
  assert.equal(inspect(restarted, 90000).projected, 46000)
})
test('預約、跨午夜及提前開考', () => {
  const now = new Date(2026, 11, 31, 23, 59).getTime()
  const midnight = nextTime('00:00', now)
  assert.equal(midnight - now, minute)
  const t = ready(basic(), midnight)
  assert.equal(inspect(t, now).waiting, true)
  assert.equal(inspect(t, midnight).waiting, false)
  assert.equal(inspect(toggle(t, now), now).waiting, false)
})
test('背景跨段、手動切換及臨時加時', () => {
  const t = ready({ stages: [{ ms: 2000 }, { ms: 4000 }, { ms: 5000 }], parallel: [] }, 1000)
  assert.equal(inspect(t, 8000).index, 2)
  assert.equal(inspect(t, 8000).left, 4000)
  assert.equal(inspect(advance(t, 1100), 1100).index, 1)
  assert.equal(inspect(adjust(t, 3300, 1000), 7000).left, 1000)
})
test('主計時結束後仍保留延長組', () => {
  const t = ready({ ...basic(8000), parallel: [{ ms: 10000 }] }, 1000)
  const s = inspect(t, 9000)
  assert.equal(s.mainOver, true)
  assert.equal(s.done, false)
  assert.equal(s.groups[0].left, 2000)
  assert.equal(inspect(t, 11000).done, true)
})
test('只在該段時長內顯示提醒', () => {
  const t = ready(basic(5 * minute), 0)
  assert.deepEqual(milestones(t, 4 * minute, [5, 10, 1]), [1])
})
