import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dateKey, sampleDay, compileDay, scheduleLabel, startBreaks } from '../src/schedule.js'
import { ready, inspect, minute } from '../src/time.js'

const at = (h, m) => new Date(2026, 11, 31, h, m).getTime()
const sample = sampleDay(at(7, 0))
test('整日考程在指定時間開考、休息和換科', () => {
  const { anchor, plan, last, total } = compileDay(sample)
  assert.equal(anchor, at(9, 0))
  assert.equal(total, 150)
  assert.equal(last, at(11, 50))
  const timer = ready(plan, anchor)
  for (const [h, m, title, minutes] of [
    [8, 58, '距離開考', 2],
    [9, 0, '國文', 50],
    [9, 42, '國文', 8],
    [9, 50, '中場休息', 10],
    [9, 59, '中場休息', 1],
    [10, 0, '數學', 50],
    [10, 12, '數學', 38],
    [11, 50, '考試結束，請停筆', 0],
  ]) {
    const state = inspect(JSON.parse(JSON.stringify(timer)), at(h, m))
    assert.equal(scheduleLabel(state, plan).heading, title)
    assert.equal(state.waiting ? -state.played : state.left, minutes * minute)
  }
})
test('考程保留午休並略過零分鐘空檔，單場可獨立使用', () => {
  const rows = structuredClone(sample.rows)
  rows[1].start = '09:50'
  rows[2].start = '13:00'
  rows[2].end = '14:50'
  const { plan } = compileDay({ ...sample, rows })
  assert.equal(plan.stages.length, 4)
  assert.equal(plan.stages[2].ms, 130 * minute)
  assert.equal(compileDay({ ...sample, rows: [rows[0]] }).plan.stages.length, 1)
  assert.equal(sampleDay(at(13, 0)).day, '2027-01-01')
})
test('拒絕時間重疊、無效日期、缺科目、跨日與過多場次', () => {
  for (const patch of [{ start: '09:40' }, { name: '  ' }, { end: '10:00' }, { end: '00:18' }, { end: '' }]) {
    const rows = structuredClone(sample.rows)
    Object.assign(rows[1], patch)
    assert.ok(compileDay({ ...sample, rows }).error)
  }
  assert.ok(compileDay({ ...sample, day: '2026-02-31' }).error)
  assert.ok(compileDay({ ...sample, rows: [] }).error)
  assert.ok(compileDay({ ...sample, rows: Array(13).fill(sample.rows[0]) }).error)
})
test('回場倒數從儲存時計算，跨午夜和再次編輯都保留原有期限', () => {
  const start = at(23, 58) + 13500
  const slides = startBreaks(
    [
      { title: ' 休息 ', minutes: 5 },
      { title: '明日議程', time: '09:30' },
    ],
    start,
  )
  assert.equal(slides[0].target, start + 5 * minute)
  assert.equal(slides[0].time, '00:03')
  assert.equal(dateKey(slides[0].target), '2027-01-01')
  assert.equal(slides[1].target, undefined)
  assert.deepEqual(startBreaks(slides, start + minute), slides)
})
