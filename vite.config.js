import { defineConfig } from 'vite'
import { timerPage, displayPage, structuredData } from './src/seo.js'

// Render each route before the browser runs React, including on direct links.
function render(html, page) {
  const { title, description, url, heading, help } = page
  const head = `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify(structuredData(page))}</script>`
  const other = page === timerPage
    ? '<a href="/display/">中場休息與全螢幕大字顯示</a>'
    : '<a href="/">考試倒數計時器</a>'
  const intro = `<main style="max-width:40rem;margin:auto;padding:12vh 6vw;line-height:1.8">
<h1>${heading}</h1><p>${description}</p><p>${help}</p>
<noscript>請開啟 JavaScript 以使用互動工具。</noscript>
<p>${other} · <a href="/exam-timer/">監考投影指南</a> · <a href="/classroom/">課堂抽籤與隨機分組</a> · <a href="/pomodoro/">線上番茄鐘</a></p>
</main>`
  return html.replace('<!-- page-head -->', head).replace('<!-- page-intro -->', intro)
}

export default defineConfig({
  plugins: [{
    name: 'shimo-pages',
    transformIndexHtml(html, context) {
      if (context.bundle) {
        this.emitFile({ type: 'asset', fileName: 'display/index.html', source: render(html, displayPage) })
      }
      return render(html, context.originalUrl?.startsWith('/display/') ? displayPage : timerPage)
    },
  }],
})
