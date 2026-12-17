import { mkdir, writeFile, readFile, readdir, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const base = 'https://exam.sectools.tw/'
const guides = [
  [
    'exam-timer',
    '考試倒數計時器與監考投影指南',
    '在一張投影片大的畫面裡安排開考、讀題、交卷與延長作答時間。',
    '開始考試倒數',
    '',
    [
      [
        '準備一場 50 分鐘的考試',
        '先核對電腦時鐘，點「期中考試」填入科目和公告，例如「請在答案紙右上角填寫學號」。選 50 分鐘，或點大數字設定時、分、秒。若 09:10 開考，計時器會顯示 10:00 結束。按 F 全螢幕投影，留幾秒讓操作列收起。',
      ],
      [
        '指定時間交卷或預約開考',
        '已知下課鐘是 10:00，可在「指定結束」輸入 10:00 後立即開始倒數。若要等到 09:10 才開考，改選「倒數時長」並啟用「預約自動開始」。兩種情況都會把已過的時刻解讀為明天。暫停或加時會順延交卷時間。',
      ],
      [
        '自動切換讀題、作答與檢查',
        '在「分段計時」依序輸入讀題 5 分、作答 50 分、檢查 5 分。三段合計一小時，畫面會顯示目前階段的倒數與結束時間。若讀題提早結束，按「下一段」立即開始作答。',
      ],
      [
        '同一試場有不同交卷時間',
        '改用「多組計時」。例如主組 60 分鐘，延長 25% 的組別共 75 分鐘。可再加其他組別，請用中性的組別名稱。主組歸零後，延長組會繼續倒數。中途按加減分鐘只調整主計時，暫停則會全體暫停。',
      ],
      [
        '考前試播與防誤觸',
        '在偏好設定確認剩餘提醒、試聽鈴聲，並從教室後排查看字級。可用黑底白字和無襯線數字提高對比。按 L 鎖定，長按鎖頭一秒解鎖。保持網頁在前景並準備備用時鐘，裝置休眠可能讓鈴聲延遲。',
      ],
    ],
  ],
  [
    'classroom',
    '課堂工具與教室投影操作指南',
    '用隨機點名、分組、電子白板、計分與 QR Code 安排一次小組課。',
    '開啟課堂工具',
    '?tools',
    [
      [
        '先分組，再公布討論題',
        '選「隨機分組」，貼上一行一人的名單或直接建立座號。以 32 人分成 6 組為例，兩組各 6 人，另四組各 5 人。按「放大投影」讓學生確認組別。人數有變動時可回到原畫面重分。',
      ],
      [
        '分享教材與計時',
        '開啟 QR Code，貼上已授權班級閱讀的教材網址，讓學生掃描。再用「投影公告」寫下任務，設定 10 分鐘倒數。安靜閱讀時使用紅燈，輕聲討論切換黃燈，自由發表切換綠燈。',
      ],
      [
        '整理想法、抽人分享',
        '電子白板可用不同筆色列出各組觀點，課後下載圖檔。「隨機點名」每次抽出一筆尚未選過的項目。若姓名重複，先在姓名前加座號，便於區分。用「分組計分」逐一記錄各組分數。',
      ],
      [
        '教室資料如何保存？',
        '名單、分組、白板與分數只留在當頁記憶體，重新整理後清除。音量計需自行啟用麥克風，僅用於本機相對音量提示。投影名稱和公告保留在本機瀏覽器，共用電腦下課前請清空公告。',
      ],
    ],
  ],
  [
    'pomodoro',
    '讀書番茄鐘與分段計時器',
    '用四回合 25 分鐘專注、5 分鐘休息安排兩小時讀書進度。',
    '開啟四回合番茄鐘',
    '?focus',
    [
      [
        '先把兩小時分成四個任務',
        '第一回整理上課筆記，第二回遮住答案做題，第三回重做錯題，第四回不看講義列出重點。每回合 25 分鐘，接一段 5 分鐘的休息。四回合合計 100 分鐘專注和 20 分鐘休息。',
      ],
      [
        '讓計時器自動換段',
        '點上方按鈕載入四回合，按開始計時。若已有其他倒數，先確認或結束該次計時，再從課堂工具選番茄鐘。需要改變節奏時，點大數字進入分段設定，修改各段長度及名稱。',
      ],
      [
        '靜音自習或模擬考',
        '在圖書館可用 M 關閉鈴聲，僅看進度與文字提醒。若要模擬整場考試，切回倒數時長，在 50 分或 90 分的單次計時中完成練習。用碼錶記錄每題完成的時間，找出最耗時的題型。',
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
<style>body{margin:0;background:#fff8e8;color:#472619;font:18px/1.95 system-ui}header{padding:8vh 6vw 12vh;text-align:center;background:linear-gradient(#fff2d690,#fff2d67a),url(/art/autumn.webp) center/cover}article,footer{max-width:720px;margin:auto;padding:32px 6vw}h1,h2{font-family:serif;line-height:1.4;text-wrap:balance}h1{font-size:clamp(28px,4vw,48px)}h2{margin-top:1.6em}a{color:#9e301a;display:inline-block;margin-right:1em;font-weight:600}.cta{padding:10px 24px;background:#aa331a;color:#fff;border-radius:10px;text-decoration:none;margin:0}footer{border-top:1px solid #d5ac80;font-size:16px}</style></head>
<body><header><a href="/">時墨</a><h1>${name}</h1><p>${description}</p><a class="cta" href="/${query}">${cta}</a></header><article>${sections.map(([h, p]) => '<h2>' + h + '</h2><p>' + p + '</p>').join('')}<a href="/${query}">${cta} →</a></article>
<footer><a href="/display/">全螢幕文字放映</a>${guides
      .filter((g) => g[0] !== slug)
      .map(([s, n]) => '<a href="/' + s + '/">' + n + '</a>')
      .join(
        '',
      )}<br><a href="https://sectools.tw/tools/?utm_source=exam&amp;utm_medium=referral&amp;utm_campaign=guide">SecTools.tw 免費工具</a><a href="https://buymeacoffee.com/stwater20">Buy Me a Coffee</a></footer></body></html>`,
  )
}
await mkdir('dist/display', { recursive: true })
const display = (await readFile('dist/index.html', 'utf8'))
  .replaceAll('時墨｜考試倒數計時器、全螢幕時鐘與課堂工具', '文字放映｜中場休息與全螢幕公告｜時墨')
  .replace('時墨｜全螢幕考試倒數計時器', '時墨｜全螢幕文字放映')
  .replaceAll('https://exam.sectools.tw/"', 'https://exam.sectools.tw/display/"')
  .replace(
    /<meta name="description".*?>/,
    '<meta name="description" content="免費全螢幕文字放映工具。輸入中場休息、回場時間、考場公告或會議訊息，投影大字與輪播多張公告，也能自訂動態插畫。">',
  )
  .replace(
    /<meta property="og:description".*?>/,
    '<meta property="og:description" content="投影自訂大字、休息時間、回場通知及多張輪播公告。">',
  )
  .replaceAll('時墨考試倒數計時器', '時墨文字放映')
  .replace('Shimo Exam Timer', 'Shimo Display')
  .replace('時墨 · 考試倒數計時器', '時墨 · 全螢幕文字放映')
  .replace('全螢幕倒數、碼錶、時鐘、投影提醒與課堂工具', '中場休息、回場時間、多張公告自動輪播')
  .replace(/"featureList":\[.*?\]/, '"featureList":["大字放映","中場休息公告","自動換頁"]')
await put('display/index.html', display)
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
