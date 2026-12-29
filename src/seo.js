// Both the published HTML and in-app navigation use these same page details.
export const base = 'https://exam.sectools.tw/'

export const timerPage = {
  preview: 'exam-timer',
  path: '/',
  url: base,
  title: '考試倒數計時器｜全螢幕時鐘與課堂工具｜時墨',
  heading: '時墨考試倒數計時器',
  alternateName: 'Shimo Exam Timer',
  description:
    '時墨是免費線上倒數計時器，免安裝就能在教室投影剩餘時間、現在時間和交卷時間。可選 50 或 90 分鐘，預約開考、分段計時，為不同組別延長作答時間，也能排一整天的考程。',
  help: '點大數字設定考試時間，或直接選 50 分鐘倒數。點「期中考試」就能修改科目、加上考場公告。按 F 全螢幕投影，讓後排也能看見還剩幾分鐘、幾點交卷。',
  features: [
    '考試倒數',
    '整日考程表',
    '預約開考',
    '多組計時',
    '全螢幕時鐘',
    '線上碼錶',
    '隨機點名',
    '隨機分組',
    '隨機座位表',
    '出席統計',
    '報告計時器',
  ],
}

export const displayPage = {
  preview: 'break-timer',
  path: '/display/',
  url: base + 'display/',
  title: '全螢幕大字顯示｜中場休息與投影公告輪播｜時墨',
  heading: '時墨全螢幕大字顯示工具',
  alternateName: 'Shimo Display',
  description:
    '把教室或會議室的投影幕變成免費的文字看板。全螢幕顯示中場休息倒數、回場時間或考場公告，最多可輪播 12 張訊息。',
  help: '點「編輯文字」，輸入「中場休息」，選「休息 10 分」或設定回場時間並開啟回場倒數。按「新增」可再放一張入場通知。用左右方向鍵換頁，或開啟「自動換頁」輪播公告。按 F 全螢幕放映。',
  features: ['大字顯示', '中場休息倒數', '回場時間', '自動換頁'],
}

export const appPages = {
  timer: timerPage,
  display: displayPage,
  clock: {
    preview: 'clock',
    path: '/clock/',
    url: base + 'clock/',
    title: '全螢幕時鐘｜線上數位時鐘與指針時鐘｜時墨',
    heading: '時墨全螢幕時鐘',
    alternateName: 'Shimo Classroom Clock',
    description:
      '免費線上時鐘，可切換大字數位時鐘和指針時鐘，顯示日期、星期與秒數。適合教室投影、會議室和教小朋友看時鐘。',
    help: '點「指針時鐘」讓學生先讀出時間，再切回「數位時鐘」對答案。按 F 全螢幕顯示，按 L 鎖定。時間跟隨這台裝置的時區，使用前請先校時。',
    features: ['數位時鐘', '指針時鐘', '日期與星期', '全螢幕投影'],
  },
  watch: {
    preview: 'stopwatch',
    path: '/stopwatch/',
    url: base + 'stopwatch/',
    title: '線上碼錶｜全螢幕正向計時與分圈紀錄｜時墨',
    heading: '時墨線上碼錶',
    alternateName: 'Shimo Stopwatch',
    description:
      '免費線上碼錶，按空白鍵開始或暫停正向計時。分圈紀錄顯示每圈用時與累計時間，也能下載 CSV，適合口試報告、演講練習和解題測速。',
    help: '每講完一段或寫完一題就按「記錄分圈」，碼錶會繼續走。點最近一圈的紀錄看每段花多久。按 R 可重設，確認後會清除所有分圈。',
    features: ['正向計時', '下載分圈 CSV', '分圈時間', '累計時間', '暫停與繼續'],
  },
}

export function modeForPath(path) {
  const route = path?.replace(/index\.html$/, '')
  return Object.keys(appPages).find((key) => appPages[key].path === route) || 'timer'
}

export function structuredData(page) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: page.heading,
    alternateName: page.alternateName,
    url: page.url,
    description: page.description,
    image: base + 'previews/' + page.preview + '.jpg',
    inLanguage: 'zh-Hant-TW',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' },
    author: { '@type': 'Organization', name: 'SecTools.tw', url: 'https://sectools.tw/' },
    featureList: page.features,
  }
}

export function updateMetadata(page) {
  document.querySelector('link[rel="canonical"]').href = page.url
  document.querySelector('meta[name="description"]').content = page.description
  document.querySelector('meta[property="og:title"]').content = page.title
  document.querySelector('meta[property="og:description"]').content = page.description
  document.querySelector('meta[property="og:url"]').content = page.url
  document.querySelector('meta[property="og:image"]').content = structuredData(page).image
  document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(
    structuredData(page),
  )
}
