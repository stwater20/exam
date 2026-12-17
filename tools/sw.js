self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files))),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('shimo-') && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (!files.includes(url.pathname) && !url.pathname.startsWith('/assets/')) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      const saved = await cache.match(url.pathname)
      if (saved && event.request.mode !== 'navigate') return saved
      try {
        const net = await fetch(event.request)
        if (net.ok) await cache.put(url.pathname, net.clone())
        return net
      } catch (e) {
        if (saved) return saved
        throw e
      }
    })(),
  )
})
