import {
  canUseWebPush,
  needsIosHomeScreen,
  urlBase64ToUint8Array
} from '@/utils/pushSupport'
import {
  dismissPrompt,
  fetchDismissedPrompts,
  fetchVapidPublicKey,
  subscribePush,
  unsubscribePush
} from '@/utils/api'

export async function registerPushWorker() {
  if (!canUseWebPush()) return null
  return navigator.serviceWorker.register('/sw.js')
}

export async function currentPushSubscription() {
  const registration = await registerPushWorker()
  if (!registration) return null
  return registration.pushManager.getSubscription()
}

export async function enablePushSubscription() {
  if (!canUseWebPush()) throw new Error('此瀏覽器不支援系統通知')
  if (needsIosHomeScreen()) throw new Error('請先把分得好加入主畫面')
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('尚未允許系統通知')

  const { publicKey } = await fetchVapidPublicKey()
  const registration = await registerPushWorker()
  if (!registration) throw new Error('此瀏覽器不支援系統通知')

  const existing = await registration.pushManager.getSubscription()
  let subscription = existing
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      })
    } catch {
      throw new Error('無法完成推播訂閱')
    }
  }
  const json = subscription.toJSON()
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    throw new Error('無法建立推播訂閱')
  }
  await subscribePush({
    endpoint: json.endpoint,
    keys: { p256dh: json.keys.p256dh, auth: json.keys.auth }
  })
  return subscription
}

export async function disablePushSubscription() {
  const subscription = await currentPushSubscription()
  if (!subscription) return
  try {
    await unsubscribePush(subscription.endpoint)
  } finally {
    await subscription.unsubscribe()
  }
}

export async function syncPushSubscription() {
  if (!canUseWebPush() || Notification.permission !== 'granted' || needsIosHomeScreen()) return
  try {
    await enablePushSubscription()
  } catch (error) {
    console.error(error)
  }
}

export async function loadDismissedPromptIds() {
  const data = await fetchDismissedPrompts()
  return data.ids
}

export async function closePrompt(promptId: string) {
  await dismissPrompt(promptId)
}
