import { useNotificationsStore } from '@/store/notifications'
import useAuth from '@/composables/auth'
import { registerPushWorker, syncPushSubscription } from '@/composables/push'

export default defineNuxtPlugin(() => {
  const { isAuthenticated } = useAuth()

  const refreshInbox = () => {
    if (!isAuthenticated.value) return
    useNotificationsStore().load().catch((error) => console.error(error))
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'notifications-refresh') refreshInbox()
    })
  }

  const start = async () => {
    if (!isAuthenticated.value) return
    await registerPushWorker().catch((error) => console.error(error))
    await syncPushSubscription()
  }

  start()
  watch(isAuthenticated, (authenticated) => {
    if (authenticated) start()
  })
})
