// Capture the real screens with example times. Run against npm run preview.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const base = process.env.EXAM_URL || 'http://127.0.0.1:4173/'
await mkdir('public/previews', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const [name, route, theme] of [
    ['exam-timer', '', 'lake'],
    ['classroom', '?tools', 'train'],
    ['seating-chart', '?tool=seats', 'garden'],
    ['attendance', '?tool=attendance', 'lake'],
    ['presentation-timer', '?report', 'garden'],
    ['pomodoro', '?focus', 'sea'],
    ['exam-schedule', '?schedule', 'meadow'],
    ['break-timer', 'display/?break=10', 'lantern'],
    ['clock', 'clock/', 'meadow'],
    ['stopwatch', 'stopwatch/', 'lake'],
  ]) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue
    const p = await browser.newPage({ viewport: { width: 1200, height: 675 }, serviceWorkers: 'block' })
    const url = new URL(route, base)
    url.searchParams.set('theme', theme)
    await p.clock.setFixedTime(new Date(2026, 11, 17, 9, 42, 0))
    await p.goto(url.href)
    await p.waitForSelector('.app')
    if (name === 'exam-schedule' || name === 'break-timer') {
      await p
        .getByRole('button', { name: name === 'exam-schedule' ? '啟用考程' : '儲存並放映', exact: true })
        .click()
      await p.locator('dialog[open]').waitFor({ state: 'hidden' })
    }
    const click = (name) => p.getByRole('button', { name, exact: true }).click()
    if (name === 'seating-chart' || name === 'attendance') {
      await click('使用座號')
      if (name === 'attendance') {
        await click('6 號')
        await click('18 號')
        await click('只投影人數')
      } else {
        await click('第 1 排第 2 位 2 號')
        await click('第 2 排第 3 位 9 號')
        await click('放大投影')
      }
    }
    if (name === 'presentation-timer') {
      await click('套用設定')
      await p.locator('dialog[open]').waitFor({ state: 'hidden' })
    }
    if (name === 'stopwatch') {
      await p.getByRole('button', { name: '開始碼錶' }).click()
      await p.clock.setFixedTime(new Date(2026, 11, 17, 9, 43, 12, 180))
      await p.getByRole('button', { name: '記錄分圈' }).click()
    }
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: 'public/previews/' + name + '.jpg', quality: 88, animations: 'disabled' })
    await p.close()
  }
} finally {
  await browser.close()
}
