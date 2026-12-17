// Both the published HTML and in-app navigation use these same page details.
export const base = 'https://exam.sectools.tw/'

export const timerPage = {
  url: base,
  title: '考試倒數計時器｜全螢幕時鐘與課堂工具｜時墨',
  heading: '時墨考試倒數計時器',
  alternateName: 'Shimo Exam Timer',
  description: '時墨是免費線上倒數計時器，免安裝就能在教室投影剩餘時間、現在時間和交卷時間。可選 50 或 90 分鐘，預約開考、分段計時，或為不同組別延長作答時間。',
  help: '點大數字設定考試時間，或直接選 50 分鐘倒數。點「期中考試」就能修改科目、加上考場公告。按 F 全螢幕投影，讓後排也能看見還剩幾分鐘、幾點交卷。',
  features: ['考試倒數', '預約開考', '多組計時', '全螢幕時鐘', '線上碼錶', '隨機點名', '隨機分組'],
}

export const displayPage = {
  url: base + 'display/',
  title: '全螢幕大字顯示｜中場休息與投影公告輪播｜時墨',
  heading: '時墨全螢幕大字顯示工具',
  alternateName: 'Shimo Display',
  description: '把教室或會議室的投影幕變成免費的文字看板。輸入中場休息、回場時間或考場公告，全螢幕放映大字，最多可輪播 12 張訊息。',
  help: '點「編輯文字」，輸入「中場休息」並設定回場時間。按「新增」可再放一張入場通知。用左右方向鍵換頁，或開啟「自動換頁」輪播公告。按 F 全螢幕放映。',
  features: ['大字顯示', '中場休息公告', '回場時間', '自動換頁'],
}

export function structuredData(page) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: page.heading,
    alternateName: page.alternateName,
    url: page.url,
    description: page.description,
    image: base + 'og.jpg',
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
  document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(structuredData(page))
}
