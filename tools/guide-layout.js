import { base } from '../src/seo.js'

const info = {
  'seating-chart': ['線上座位表', '30 人座位表，講台在上方，每排六個座號', '#d5efe7'],
  attendance: ['課堂點名表', '出席統計投影，應到三十人、實到二十八人、缺席兩人', '#ffebcf'],
  'presentation-timer': ['報告計時器', '兔兔風車花園的報告計時，第一段上台報告八分鐘', '#ffdfdc'],
  'exam-timer': ['監考投影', '期中考試的全螢幕倒數，附現在時間與預計交卷時間', '#d8f0ed'],
  'exam-schedule': ['整日考程表', '國文剩餘八分鐘，下一場是十點的數學考試', '#ffedc3'],
  'break-timer': ['中場休息', '山城天燈背景上顯示休息倒數與回場時間', '#e9e4ff'],
  classroom: ['課堂工具', '隨機點名、分組、公告與電子白板等課堂工具選單', '#ffe7d9'],
  pomodoro: ['番茄鐘讀書法', '海底場景的第一段二十五分鐘專注計時', '#d8f3fb'],
}

function shortcuts(slug) {
  if (slug === 'exam-schedule')
    return `<table><caption>上午段考範例</caption>
  <thead><tr><th>科目</th><th>開考</th><th>交卷</th><th>考後休息</th></tr></thead>
  <tbody>${['國文', '數學', '英文']
    .map((subject, i) => {
      const h = ['09', '10', '11'][i]
      return `<tr><th scope="row">${subject}</th><td>${h}:00</td><td>${h}:50</td><td>${i === 2 ? '結束' : '10 分鐘'}</td></tr>`
    })
    .join('')}</tbody></table>`
  const links = {
    'seating-chart': [
      ['線上排座', '/?tool=seats'],
      ['出席登記', '/?tool=attendance'],
      ['隨機分組', '/?tool=groups'],
    ],
    attendance: [
      ['點名表', '/?tool=attendance'],
      ['抽籤', '/?tool=pick'],
      ['隨機分組', '/?tool=groups'],
    ],
    'presentation-timer': [
      ['三段報告', '/?report'],
      ['5 分鐘', '/?seconds=300'],
      ['10 分鐘', '/?seconds=600'],
      ['正向計時', '/stopwatch/'],
    ],
    'exam-timer': [50, 60, 90, 120].map((n) => [n + ' 分鐘', '/?seconds=' + n * 60]),
    'break-timer': [5, 10, 15, 20, 30].map((n) => [n + ' 分鐘', '/display/?break=' + n]),
    classroom: [
      ['隨機點名', '/?tool=pick'],
      ['隨機分組', '/?tool=groups'],
      ['討論 10 分鐘', '/?seconds=600'],
      ['報告碼錶', '/stopwatch/'],
    ],
    pomodoro: [
      ['專注 25 分鐘', '/?seconds=1500'],
      ['休息 5 分鐘', '/?seconds=300'],
      ['四回合', '/?focus'],
    ],
  }
  return `<div class="options"><strong>快速設定</strong>${links[slug]
    .map(([label, url]) => `<a href="${url}">${label}</a>`)
    .join('')}</div>`
}

export function guideLayout([slug, name, description, cta, query, sections], guides, support) {
  const url = base + slug + '/'
  const image = base + 'previews/' + slug + '.jpg'
  const [label, alt, tint] = info[slug]
  const [title, sub] = name.split('｜')
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: name,
    description,
    url,
    image,
    mainEntityOfPage: url,
    inLanguage: 'zh-Hant-TW',
    author: { '@type': 'Organization', name: 'SecTools.tw', url: 'https://sectools.tw/' },
  }
  const trail = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '時墨', item: base },
      { '@type': 'ListItem', position: 2, name: label, item: url },
    ],
  }
  const link = `<a class="cta" href="/${query}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2q0-2 2-1l9 6q2 1 0 2L5 15q-2 1-2-1Z" fill="currentColor"/></svg>${cta}</a>`
  return `<!doctype html>
<html lang="zh-Hant-TW"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}｜時墨</title>
<meta name="description" content="${description}"><link rel="canonical" href="${url}">
<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/guide.css">
<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${alt}">
<meta property="og:type" content="article"><meta property="og:title" content="${name}">
<meta property="og:url" content="${url}"><meta property="og:description" content="${description}">
<meta property="og:locale" content="zh_TW"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(article)}</script>
<script type="application/ld+json">${JSON.stringify(trail)}</script></head>
<body style="--tint:${tint}"><header>
<nav aria-label="網站導覽"><a class="brand" href="/"><img src="/mark.svg" width="37" height="38" alt="">時墨</a><span>/</span>${label}
<a class="back" href="/">開啟倒數計時器</a></nav>
<div class="hero"><div><h1>${title}<span>${sub}</span></h1><p>${description}</p>${link}</div>
<a class="photo" href="/${query}"><img src="/previews/${slug}.jpg" alt="${alt}" width="1200" height="675"></a></div></header>
<main><article>${shortcuts(slug)}
${sections.map(([question, answer], i) => `<section id="step-${i + 1}"><h2>${question}</h2><p>${answer}</p></section>`).join('')}
${link}</article>
<aside><h2>更多使用指南</h2><div class="related">${guides
    .filter(([id]) => id !== slug)
    .map(
      ([id]) =>
        `<a href="/${id}/"><img width="192" height="108" loading="lazy" src="/previews/${id}.jpg" alt="">${info[id][0]}</a>`,
    )
    .join('')}</div></aside></main>
<footer><a href="/">考試倒數</a><a href="/clock/">全螢幕時鐘</a><a href="/stopwatch/">線上碼錶</a><a href="/display/">文字放映</a>${support}</footer>
</body></html>`
}
