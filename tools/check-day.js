import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

await mkdir('.tmp', { recursive: true })
const root = process.env.EXAM_URL || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'no-preference',
  })
  page.setDefaultTimeout(6500)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const time = (h, m, sec = 0) => page.clock.setFixedTime(new Date(2026, 11, 17, h, m, sec))
  const shot = (name) => page.screenshot({ path: '.tmp/check-' + name + '.jpg', animations: 'disabled' })
  const expectTime = async (value) => page.locator('.digits[aria-label="' + value + '"]').waitFor()
  await time(8, 55)
  await page.goto(root + 'exam-schedule/')
  await page.locator('header .cta').click()
  await page.locator('.planner').waitFor()
  await page.getByLabel('第 2 場開考').fill('09:49')
  await page.getByRole('alert').waitFor()
  assert.equal(await page.getByRole('button', { name: '啟用考程' }).isEnabled(), false)
  await page.getByLabel('第 2 場開考').fill('10:00')
  await click('新增場次')
  await click('刪除第 4 場')
  await click('儲存範本')
  await page.getByText('已存成這台裝置的範本', { exact: false }).waitFor()
  await click('啟用考程')
  await expectTime('05:00')
  await page.keyboard.press('Space')
  await page.keyboard.press('+')
  await expectTime('05:00')
  await time(9, 42)
  await expectTime('08:00')
  assert.equal(await page.locator('h1').innerText(), '國文')
  await page.reload()
  await expectTime('08:00')
  await time(9, 53)
  await expectTime('07:00')
  assert.match(await page.locator('.stageCount').innerText(), /數學/)
  await shot('gap')
  await time(10, 12)
  await expectTime('38:00')
  await page.setViewportSize({ width: 320, height: 568 })
  await click('考程表')
  assert.ok(await page.locator('.planner').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
  assert.ok(
    await page
      .locator('.planner input[type="time"]')
      .evaluateAll((inputs) => inputs.every((el) => el.clientWidth > 135)),
  )
  await shot('tiny-plan')
  await click('關閉')
  await shot('tiny-day')
  await click('結束考程')
  await click('確認結束')
  await page.goto(root + 'break-timer/')
  await page.locator('header .cta').click()
  await click('儲存並放映')
  await page.getByRole('timer').getByText('10:00').waitFor()
  await time(10, 17)
  await page.reload()
  await page.getByRole('timer').getByText('05:00').waitFor()
  await time(10, 22)
  await page.getByRole('heading', { name: '請回座' }).waitFor()
  await click('編輯文字')
  await page.getByLabel('回場時間').fill('10:24')
  const enabled = page.getByLabel('顯示回場倒數')
  if (!(await enabled.isChecked())) await enabled.check()
  await click('儲存並放映')
  await page.getByRole('timer').getByText('02:00').waitFor()
  for (const [label, path] of [
    ['碼錶', 'stopwatch/'],
    ['時鐘', 'clock/'],
    ['倒數計時', ''],
  ]) {
    await click(label)
    assert.equal(page.url(), root + path)
    await page.reload()
    await page.getByRole('button', { name: label, pressed: true, exact: true }).waitFor()
    assert.equal(
      await page.locator('link[rel=canonical]').getAttribute('href'),
      'https://exam.sectools.tw/' + path,
    )
  }
  await page.setViewportSize({ width: 1280, height: 780 })
  await click('選擇場景')
  await click('山城天燈')
  await click('關閉')
  await page.waitForFunction(() =>
    document
      .querySelector('.scene .catTail')
      .getAnimations()
      .some((a) => a.currentTime > 50),
  )
  await click('開始計時')
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('.scene .catTail')).animationPlayState === 'paused',
  )
  await click('暫停計時')
  await click('選擇場景')
  await click('晨光鴨鴨湖')
  await click('關閉')
  await page.waitForFunction(() =>
    document
      .querySelector('.scene .duck')
      .getAnimations()
      .some((a) => a.currentTime > 50),
  )
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1))
  await page.context().setOffline(true)
  for (const pageName of [
    'clock/',
    'stopwatch/',
    'break-timer/',
    'exam-schedule/',
    'attendance/',
    'seating-chart/',
    'presentation-timer/',
  ]) {
    const res = await page.goto(root + pageName)
    assert.equal(res.status(), 200)
    await page.locator('main').waitFor()
  }
  assert.deepEqual(errors, [])
  console.log('Schedule, recovery, return deadline, tool routes, motion and offline checks passed')
} finally {
  await browser.close()
}
