import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { base } from '../src/seo.js'

// Check the HTML sent to visitors before JavaScript runs, locally or after deployment.
async function read(path) {
  if (!process.env.EXAM_URL) return readFile('dist/' + path, 'utf8')
  const response = await fetch(new URL(path, process.env.EXAM_URL))
  assert.equal(response.status, 200, path)
  return response.text()
}

const sitemap = await read('sitemap.xml')
const titles = new Set()
const descriptions = new Set()
for (const [path, topic] of [
  ['', '考試倒數計時器'],
  ['display/', '大字顯示'],
  ['clock/', '全螢幕時鐘'],
  ['stopwatch/', '線上碼錶'],
  ['exam-schedule/', '整日考程表'],
  ['break-timer/', '中場休息倒數'],
  ['exam-timer/', '監考投影'],
  ['seating-chart/', '線上座位表'],
  ['attendance/', '課堂點名表'],
  ['presentation-timer/', '報告計時器'],
  ['classroom/', '隨機抽籤'],
  ['pomodoro/', '線上番茄鐘'],
]) {
  const url = base + path
  assert.ok(sitemap.includes('<loc>' + url + '</loc>'), url)
  const html = await read(process.env.EXAM_URL ? path : path + 'index.html')
  const title = html.match(/<title>(.+?)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(title?.includes(topic) && !titles.has(title), url + ' title')
  assert.ok(description && !descriptions.has(description), url + ' description')
  titles.add(title)
  descriptions.add(description)
  assert.equal(html.match(/<link rel="canonical"/g)?.length, 1, url)
  assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), url)
  assert.ok(html.includes('<meta property="og:url" content="' + url + '">'), url)
  assert.ok(!html.includes('noindex'), url)
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1])
  if (schema['@type'] === 'Article') {
    const breadcrumb = JSON.parse(
      [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)][1][1],
    )
    assert.equal(breadcrumb.itemListElement.at(-1).item, url)
  }
  assert.equal(schema.url, url)
  assert.ok(html.includes('href="/classroom/"') || path === 'classroom/', url + ' links')
  assert.equal(schema.description, description)
  assert.ok(html.includes('<meta property="og:image" content="' + schema.image + '">'))
  assert.ok((await read(schema.image.slice(base.length))).length > 1024)
  assert.ok(html.match(/<h1>(.+?)<\/h1>/)?.[1].includes(topic), url + ' heading')
  console.log('OK', url, title)
}

assert.equal([...sitemap.matchAll(/<loc>/g)].length, titles.size)
