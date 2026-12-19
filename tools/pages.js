import { mkdir, writeFile, readFile, readdir, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { base } from '../src/seo.js'

const guides = [
  [
    'exam-timer',
    '監考投影指南｜如何設定考試時間與交卷提醒',
    '大學期中考、期末考或模擬考，如何用全螢幕計時器提醒交卷？從 50 分鐘倒數開始，示範指定結束時間、讀題與作答分段，以及同場考生延長作答的設定。',
    '開啟 50 分鐘倒數',
    '?seconds=3000',
    [
      [
        '考試計時器怎麼投影到教室大螢幕？',
        '把電腦接上投影機，確認教室螢幕看得到計時器，再核對電腦時鐘。點「期中考試」填入科目和公告，例如「請在答案紙右上角填寫學號」。選 50 分鐘，09:10 開始計時，畫面就會顯示 10:00 結束。按 F 全螢幕投影，幾秒後操作列會收起。',
      ],
      [
        '晚開考 5 分鐘，怎麼在下課鐘響時準時交卷？',
        '假設 09:15 才發完考卷，仍要在 10:00 收卷。點大數字，選「指定結束」，輸入 10:00 後立即倒數，就會剩下 45 分鐘。若全班已經準備好，想等到整點才開考，改選「倒數時長」並啟用「預約自動開始」。已過的時刻會算到明天，暫停或加時會順延交卷時間。',
      ],
      [
        '90 分鐘考試如何提醒最後 5 分鐘？',
        '開啟<a href="/?seconds=5400">90 分鐘倒數</a>，在偏好設定的「剩餘時間提醒」確認「5 分」已選取。若 13:30 開始、15:00 交卷，14:55 就會出現提醒。試場要保持安靜時，按 M 關閉音效，仍可看到畫面提示。',
      ],
      [
        '自動切換讀題、作答與檢查',
        '在「分段計時」依序輸入讀題 5 分、作答 50 分、檢查 5 分。三段合計一小時，畫面會顯示目前階段的倒數與結束時間。若讀題提早結束，按「下一段」立即開始作答。',
      ],
      [
        '延長作答時間的考生如何分組計時？',
        '改用「多組計時」。例如主組 60 分鐘，延長 25% 的組別共 75 分鐘。可再加其他組別，請用中性的組別名稱。主組歸零後，延長組會繼續倒數。中途按加減分鐘只調整主計時，暫停則會全體暫停。',
      ],
      [
        '監考時如何防止誤觸？',
        '考前先試聽鈴聲，並從教室後排查看字級。可用黑底白字和無襯線數字提高對比。按 L 鎖定，長按鎖頭一秒解鎖。保持網頁在前景並準備備用時鐘，裝置休眠可能讓鈴聲延遲。',
      ],
      [
        '兩場考試之間怎麼顯示回場時間？',
        '切到<a href="/display/">全螢幕大字顯示</a>，按「編輯文字」寫下「中場休息」，設定 15:20 回場。若下一場要換教室，再加一張考場公告，開啟自動換頁。也可以看 <a href="https://sectools.tw/archives/2551">SecTools.tw 的監考與中場休息操作範例</a>。',
      ],
    ],
  ],
  [
    'classroom',
    '課堂工具｜隨機抽籤點名、分組與教室計時器',
    '老師可用座號或名單進行不重複抽籤。以 32 位學生分成 6 組為例，示範如何用隨機分組工具安排討論、投影 10 分鐘倒數，再用電子白板記錄各組答案。',
    '開啟課堂工具',
    '?tools',
    [
      [
        '隨機分組工具怎麼分配人數？',
        '選「隨機分組」，貼上一行一人的名單或直接建立座號。以 32 人分成 6 組為例，兩組各 6 人，另四組各 5 人。按「放大投影」讓學生確認組別。人數有變動時可回到原畫面重分。',
      ],
      [
        '小組討論如何用課堂計時器倒數 10 分鐘？',
        '開啟 QR Code，貼上教材網址讓學生掃描，再用「投影公告」寫下任務。回到倒數畫面選「10 分」，按「開始計時」。也可以事先開好<a href="/?seconds=600">10 分鐘倒數計時器</a>，上課時按空白鍵開始。',
      ],
      [
        '如何用座號隨機抽籤，讓同一人不重複上台？',
        '開啟「隨機點名」，填入最後座號，按「使用座號」。有缺席或跳號時，先在名單刪除對應的那一行，再按「抽出下一位」。每次會從尚未抽過的名單抽一筆。若使用姓名，請先移除重複資料，並在同名學生前加上座號。',
      ],
      [
        '怎麼保存電子白板上的討論結果？',
        '在「電子白板」用不同筆色列出各組觀點，按「下載圖片」就能留給下堂課使用。要記錄搶答得分，可回到課堂工具選「分組計分」。',
      ],
      [
        '教室資料如何保存？',
        '名單、分組、白板與分數只留在當頁記憶體，重新整理後清除。音量計需自行啟用麥克風，僅用於本機相對音量提示。投影名稱和公告保留在本機瀏覽器，共用電腦下課前請清空公告。',
      ],
    ],
  ],
  [
    'pomodoro',
    '線上番茄鐘｜25 分鐘專注、5 分鐘休息的讀書計時器',
    '用免費的線上番茄鐘安排兩小時自習。每回合專注 25 分鐘、休息 5 分鐘，計時器自動切換四回合。可自訂各段時間，在圖書館也能靜音使用。',
    '開啟四回合番茄鐘',
    '?focus',
    [
      [
        '番茄鐘讀書法怎麼用？',
        '先挑一個能在 25 分鐘內完成的小任務，例如重做昨天的三題錯題。開啟番茄鐘，按「開始計時」。專注時間結束後，畫面會換成 5 分鐘休息，起身喝水或伸展，再回來做下一個任務。',
      ],
      [
        '兩小時可以讀幾個番茄鐘？',
        '用時墨預設的四回合，合計 100 分鐘專注和 20 分鐘休息。可以在晚上 7 點整理筆記、7 點半做題、8 點訂正、8 點半複習，到 9 點結束。',
      ],
      [
        '番茄鐘計時器可以自訂時間嗎？',
        '載入四回合後，點大數字進入「分段計時」，修改每段的長度和名稱。想在最後多休息一會，可以只把最後一次休息改為 15 分鐘。若已有其他倒數，請先結束該次計時，再從課堂工具選番茄鐘。',
      ],
      [
        '靜音自習或模擬考',
        '在圖書館可按 M 關閉鈴聲，僅看進度與文字提醒。若要模擬整場考試，可改用<a href="/?seconds=3000">50 分鐘倒數</a>或<a href="/?seconds=5400">90 分鐘倒數</a>。想找出最耗時的題型，可切到線上碼錶，每完成一題就按一次「記錄分圈」。',
      ],
    ],
  ],
]
const put = (path, body) => writeFile('dist/' + path, body)
for (const [slug, name, description, cta, query, sections] of guides) {
  await mkdir('dist/' + slug, { recursive: true })
  const url = base + slug + '/'
  await put(
    slug + '/index.html',
    `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}｜時墨</title>
<meta name="description" content="${description}"><link rel="canonical" href="${url}"><link rel="icon" href="/mark.svg"><meta property="og:image" content="${base}og.jpg"><meta property="og:type" content="article"><meta property="og:title" content="${name}"><meta property="og:url" content="${url}"><meta property="og:description" content="${description}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: name, description, url, image: base + 'og.jpg', author: { '@type': 'Organization', name: 'SecTools.tw', url: 'https://sectools.tw/' } })}</script>
<style>body{margin:0;background:#fff8e8;color:#472619;font:18px/1.95 system-ui}header{padding:8vh 6vw 12vh;text-align:center;background:linear-gradient(#fff2d690,#fff2d67a),url(/art/meadow.webp) center/cover}article,footer{max-width:720px;margin:auto;padding:32px 6vw}header p{max-width:680px;margin:1em auto 1.5em;text-wrap:pretty}article p a{display:inline;margin:0 .15em}h1,h2{line-height:1.4;text-wrap:balance}h1{font-size:clamp(28px,4vw,48px)}h2{margin-top:1.6em}a{color:#9e301a;display:inline-block;margin-right:1em;font-weight:600}.cta{padding:10px 24px;background:#aa331a;color:#fff;border-radius:10px;text-decoration:none;margin:0}footer{border-top:1px solid #d5ac80;font-size:16px}</style></head>
<body><header><a href="/">時墨考試倒數計時器</a><h1>${name}</h1><p>${description}</p><a class="cta" href="/${query}">${cta}</a></header><article>${sections.map(([h, p]) => '<h2>' + h + '</h2><p>' + p + '</p>').join('')}<a href="/${query}">${cta} →</a></article>
<footer><a href="/display/">中場休息與全螢幕大字顯示</a>${guides
      .filter((g) => g[0] !== slug)
      .map(([s, n]) => '<a href="/' + s + '/">' + n + '</a>')
      .join(
        '',
      )}<br><a href="https://sectools.tw/tools/?utm_source=exam&amp;utm_medium=referral&amp;utm_campaign=guide">SecTools.tw 免費工具</a><a href="https://sectools.tw/support"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-.16em;margin-right:.35em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M6 5V3m4 2V2m4 3V3"/></svg>小額贊助</a></footer></body></html>`,
  )
}
const pages = ['/', '/display/', ...guides.map(([slug]) => '/' + slug + '/')]
await put(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((url) => '<url><loc>' + base + url.slice(1) + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
await put(
  '404.html',
  '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="robots" content="noindex"><title>找不到頁面｜時墨</title><h1>找不到這個頁面</h1><a href="/">回到時墨考試計時器</a></html>',
)
for (const size of [192, 512])
  await sharp('public/mark.svg')
    .resize(size, size)
    .png()
    .toFile('dist/icon-' + size + '.png')
for (const font of ['chiron-goround-tc', 'nunito'])
  await copyFile('node_modules/@fontsource-variable/' + font + '/LICENSE', 'dist/' + font + '-license.txt')
const assets = (await readdir('dist/assets'))
  .filter((n) => !n.includes('chiron-goround-tc'))
  .map((n) => '/assets/' + n)
const files = [
  ...pages,
  ...assets,
  ...(await readdir('dist/art')).map((n) => '/art/' + n),
  '/manifest.webmanifest',
  '/mark.svg',
  '/icon-192.png',
  '/icon-512.png',
]
const hash = createHash('sha256')
for (const path of files)
  hash.update(await readFile('dist' + (path.endsWith('/') ? path + 'index.html' : path)))
hash.update(await readFile('tools/sw.js'))
await put(
  'sw.js',
  'const version="shimo-' +
    hash.digest('hex').slice(0, 12) +
    '", files=' +
    JSON.stringify(files) +
    ';\n' +
    (await readFile('tools/sw.js', 'utf8')),
)
