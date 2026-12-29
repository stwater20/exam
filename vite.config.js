import { defineConfig } from 'vite'
import { appPages, modeForPath, structuredData } from './src/seo.js'

// Render each route before the browser runs React, including on direct links.
function render(html, page) {
  const { title, description, url, heading, help } = page
  const head = `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${structuredData(page).image}">
<meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify(structuredData(page))}</script>`
  const other = Object.values(appPages)
    .filter((entry) => entry !== page)
    .map((entry) => `<a href="${entry.path}">${entry.heading}</a>`)
    .join(' · ')
  const intro = `<main style="max-width:40rem;margin:auto;padding:12vh 6vw;line-height:1.8">
<h1>${heading}</h1><p>${description}</p><p>${help}</p>
<noscript>請開啟 JavaScript 以使用互動工具。</noscript>
<p>${other} · <a href="/exam-schedule/">整日考程表</a> · <a href="/break-timer/">休息倒數</a> · <a href="/exam-timer/">監考投影指南</a> · <a href="/classroom/">課堂抽籤與隨機分組</a> · <a href="/presentation-timer/">報告計時器</a> · <a href="/seating-chart/">隨機座位表</a> · <a href="/attendance/">課堂點名表</a> · <a href="/pomodoro/">線上番茄鐘</a></p>
</main>`
  return html.replace('<!-- page-head -->', head).replace('<!-- page-intro -->', intro)
}

export default defineConfig({
  plugins: [
    {
      name: 'shimo-pages',
      transformIndexHtml(html, context) {
        if (context.bundle) {
          for (const page of Object.values(appPages)) {
            if (page.path !== '/')
              this.emitFile({
                type: 'asset',
                fileName: page.path.slice(1) + 'index.html',
                source: render(html, page),
              })
          }
        }
        return render(html, appPages[modeForPath(context.originalUrl?.split('?')[0])])
      },
    },
  ],
})
