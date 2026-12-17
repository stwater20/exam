export const minute = 60_000
export const pad = (value) => String(value).padStart(2, '0')
export function duration(ms, roundUp = true) {
  const value = Math.max(0, Math[roundUp ? 'ceil' : 'floor'](ms / 1000))
  const hours = Math.floor(value / 3600)
  return [hours ? pad(hours) : null, pad(Math.floor(value / 60) % 60), pad(value % 60)]
    .filter(Boolean)
    .join(':')
}
export function wallTime(ms, seconds = true) {
  const t = new Date(ms)
  return [pad(t.getHours()), pad(t.getMinutes()), ...(seconds ? [pad(t.getSeconds())] : [])].join(':')
}
export function nextTime(hm, now) {
  const [h, m] = hm.split(':').map(Number)
  const t = new Date(now)
  t.setHours(h, m, 0, 0)
  if (t.getTime() <= now) t.setDate(t.getDate() + 1)
  return t.getTime()
}
export function endLabel(t, now) {
  const future = new Date(t).toDateString() !== new Date(now).toDateString()
  return (future ? '次日 ' : '') + wallTime(t)
}
export function basic(ms = 50 * minute) {
  return { stages: [{ name: '', ms }], parallel: [] }
}
export function ready(plan = basic(), start = null) {
  return { plan, anchor: start, offset: 0, paused: false, delta: plan.stages.map(() => 0) }
}
export function elapsed(timer, now) {
  return timer.offset + (timer.anchor === null ? 0 : now - timer.anchor)
}
// One timestamp drives all stages and groups, including after sleep or a reload.
export function inspect(timer, now) {
  const played = elapsed(timer, now)
  const waiting = played < 0
  const used = Math.max(0, played)
  const { stages, parallel } = timer.plan
  let end = 0,
    index = 0
  const spans = stages.map(({ ms }, i) => ms + timer.delta[i])
  for (const [i, ms] of spans.entries()) {
    end += ms
    index = i
    if (used < end) break
  }
  const groups = parallel.map((g) => ({ ...g, left: Math.max(0, g.ms - used) }))
  const left = Math.max(0, end - used)
  const mainOver = !left
  const done = mainOver && groups.every((g) => !g.left)
  const active = timer.anchor !== null && !done
  return {
    played,
    waiting,
    used,
    index,
    end,
    span: spans[index],
    left,
    groups,
    mainOver,
    done,
    active,
    ready: timer.anchor === null && !timer.paused,
    projected: now + end - played,
  }
}
export function toggle(timer, now) {
  const s = inspect(timer, now)
  if (s.done) return ready(timer.plan, now)
  if (s.waiting) return { ...timer, anchor: now }
  if (s.active) return { ...timer, offset: s.used, anchor: null, paused: true }
  return { ...timer, anchor: now, paused: false }
}
export function adjust(timer, now, ms) {
  const s = inspect(timer, now)
  if (s.waiting || s.mainOver) return timer
  const delta = timer.delta.slice()
  delta[s.index] += Math.max(1000 - s.left, ms)
  return { ...timer, delta }
}
export function advance(timer, now) {
  const s = inspect(timer, now)
  if (s.index === timer.plan.stages.length - 1 || s.waiting) return timer
  return { ...timer, offset: s.end, anchor: s.active ? now : null, paused: !s.active }
}
export function milestones(timer, now, warnings) {
  const s = inspect(timer, now)
  if (!s.active || s.waiting || s.mainOver) return []
  return warnings.filter((m) => s.left <= m * minute && s.span > m * minute).sort((a, b) => a - b)
}
