import { minute } from './time.js'

export function reportPlan() {
  return {
    activity: { name: '小組報告', note: '' },
    stages: [
      { name: '上台報告', ms: 8 * minute },
      { name: '提問與回饋', ms: 2 * minute },
      { name: '換組準備', ms: minute },
    ],
    parallel: [],
  }
}
export function pomodoro() {
  return {
    activity: { name: '番茄鐘', note: '' },
    stages: Array.from({ length: 8 }, (_, i) => ({
      name: i % 2 ? '休息' : '專注',
      ms: (i % 2 ? 5 : 25) * minute,
    })),
    parallel: [],
  }
}
export function validPlan(plan) {
  if (!Array.isArray(plan?.stages) || !Array.isArray(plan.parallel)) return false
  const { stages, parallel } = plan
  if (!stages.length || stages.length > 12 || parallel.length > 3 || (stages.length > 1 && parallel.length))
    return false
  return (
    [...stages, ...parallel].every(
      (x) => typeof x?.name === 'string' && Number.isFinite(x.ms) && x.ms >= 1000 && x.ms <= 86400000,
    ) && stages.reduce((n, x) => n + x.ms, 0) <= 86400000
  )
}
