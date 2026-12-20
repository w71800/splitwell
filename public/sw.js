self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

function readPayload(event) {
  try {
    return event.data ? event.data.json() : null
  } catch {
    return null
  }
}

self.addEventListener('push', (event) => {
  const payload = readPayload(event) || {}
  const title = payload.title || '你有一則新通知'
  const body = payload.body || ''
  const url = payload.url || '/notifications'
  const tag = payload.id || 'splitwell-notice'

  event.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body,
      icon: '/icons/any-192.png',
      badge: '/icons/any-192.png',
      tag,
      data: { url }
    })
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      client.postMessage({ type: 'notifications-refresh' })
    }
  })())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/notifications'
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus()
        if ('navigate' in client) await client.navigate(url)
        return
      }
    }
    await self.clients.openWindow(url)
  })())
})
