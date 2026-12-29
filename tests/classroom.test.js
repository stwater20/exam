import test from 'node:test'
import assert from 'node:assert/strict'
import { parseList, availableIds, makeSeats, mixSeats, makeTeams, csvText, newList } from '../src/roster.js'
import { reportPlan, pomodoro, validPlan } from '../src/plans.js'
import { basic, ready, inspect, minute } from '../src/time.js'

test('roster handles duplicate names, late arrivals and separate pick history', () => {
  const names = parseList(' 甲\n乙，丙、甲,\r\n丁  ')
  assert.deepEqual(names, ['甲', '乙', '丙', '甲', '丁'])
  assert.deepEqual(availableIds(names, [1, 2], [0]), [3, 4])
  assert.deepEqual(availableIds(names, [], [0]), [1, 2, 3, 4])
  assert.deepEqual(availableIds(names, [0, 1, 2, 3, 4]), [])
  assert.equal(newList('甲').seats.length, 0)
})
test('each attending student appears once and group sizes differ by at most one', () => {
  const ids = availableIds(Array(34).fill('同學'), [0, 29])
  const teams = makeTeams(ids, 6)
  assert.deepEqual(
    teams.map((t) => t.length),
    [6, 6, 5, 5, 5, 5],
  )
  assert.deepEqual(
    teams.flat().sort((a, b) => a - b),
    ids,
  )
})
test('locked empty and occupied seats stay fixed while everyone remains seated exactly once', () => {
  for (const count of [1, 29, 30, 31, 120])
    for (const cols of [2, 6, 12]) {
      const seats = makeSeats(count, cols, true)
      assert.equal(seats.length, (Math.ceil(count / cols) + 1) * cols)
      const shuffled = mixSeats(seats, [0, seats.length - 1])
      assert.equal(shuffled[0], 0)
      assert.equal(shuffled.at(-1), null)
      assert.deepEqual(
        shuffled.filter((n) => n !== null).sort((a, b) => a - b),
        seats.slice(0, count),
      )
      assert.deepEqual(
        mixSeats(
          seats,
          seats.map((_, i) => i),
        ),
        seats,
      )
    }
})
test('CSV escapes quotes, commas and formula prefixes and keeps numeric scores', () => {
  assert.equal(csvText([['張"同學', '甲,乙', -3]]), '\uFEFF"張""同學","甲,乙","-3"')
  for (const cell of ['=1+1', ' +5', '\t@A1', '-7', '＝22']) assert.ok(csvText([[cell]]).includes("'" + cell))
})
test('saved time plans respect normal limits and report transitions', () => {
  for (const plan of [
    reportPlan(),
    pomodoro(),
    basic(),
    { ...basic(), parallel: [{ name: 'A', ms: 50 * minute }] },
  ])
    assert.ok(validPlan(plan))
  for (const plan of [
    null,
    {},
    basic(0),
    basic(Infinity),
    { ...reportPlan(), parallel: basic().stages },
    { ...reportPlan(), stages: Array(13).fill(basic().stages[0]) },
    { ...basic(), stages: [...basic(86400000).stages, ...basic().stages] },
  ])
    assert.equal(validPlan(plan), false)
  const t = ready(reportPlan(), 0)
  assert.equal(inspect(t, 8 * minute).index, 1)
  assert.equal(inspect(t, 10 * minute).index, 2)
  assert.equal(inspect(t, 11 * minute).done, true)
})
