import { minute, pad, wallTime } from './time.js'

export function dateKey(now) {
  const d = new Date(now)
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}

export function sampleDay(now) {
  const date = new Date(now)
  if (date.getHours() >= 11) date.setDate(date.getDate() + 1)
  return {
    day: dateKey(date),
    rows: [
      { name: '國文', start: '09:00', end: '09:50' },
      { name: '數學', start: '10:00', end: '10:50' },
      { name: '英文', start: '11:00', end: '11:50' },
    ],
  }
}

// Anchor the whole day to the first bell. Breaks fill every gap, so the normal
// timestamp-based timer catches up across a late start, background tab or reload.
export function compileDay({ day, rows }) {
  if (!day || !rows.length || rows.length > 12) return { error: '請設定日期與 1 至 12 場考試。' }
  const stages = []
  let anchor,
    last,
    total = 0
  for (const [index, row] of rows.entries()) {
    const start = new Date(day + 'T' + row.start).getTime()
    const end = new Date(day + 'T' + row.end).getTime()
    const number = index + 1
    if (
      !row.name.trim() ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      dateKey(start) !== day ||
      dateKey(end) !== day ||
      wallTime(start, false) !== row.start ||
      wallTime(end, false) !== row.end
    )
      return { error: '請填好第 ' + number + ' 場的科目與時間。' }
    if (end <= start) return { error: '第 ' + number + ' 場的交卷時間須晚於開考時間，限同一天。' }
    if (start < last) return { error: '第 ' + number + ' 場與上一場重疊，請按時間順序排列。' }
    if (index === 0) anchor = start
    if (start > last) stages.push({ name: '中場休息', ms: start - last, rest: true, number })
    stages.push({ name: row.name.trim(), ms: end - start, number })
    total += (end - start) / minute
    last = end
  }
  return { plan: { stages, parallel: [], schedule: { day, rows } }, anchor, last, total }
}

export function scheduleLabel(s, plan) {
  const { day, rows } = plan.schedule
  const step = plan.stages[s.index]
  const row = rows[step.number - 1]
  const next = rows[step.number]
  if (s.done) return { heading: '考試結束，請停筆', detail: day + ' · 全部 ' + rows.length + ' 場已結束' }
  if (s.waiting || step.rest) {
    return {
      heading: s.waiting ? '距離開考' : '中場休息',
      detail:
        (s.waiting ? day.slice(5).replace('-', '/') + ' · ' : '下一場 · ') +
        row.name +
        '　' +
        row.start +
        ' 開考',
    }
  }
  return {
    heading: step.name,
    detail:
      '第 ' +
      step.number +
      ' / ' +
      rows.length +
      ' 場　' +
      row.start +
      ' – ' +
      row.end +
      (next ? '　下一場 ' + next.start + ' ' + next.name : ''),
  }
}

// Relative breaks start when the teacher confirms, never while editing.
export function startBreaks(slides, now) {
  return slides.map(({ minutes, ...slide }) => {
    const target = minutes ? now + minutes * minute : slide.target
    return {
      ...slide,
      title: slide.title.trim(),
      time: minutes ? wallTime(target, false) : slide.time,
      target,
    }
  })
}
