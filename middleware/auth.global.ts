import { loginHint } from '@/utils/feedback'
import useAuth from '@/composables/auth'
import { rememberReturnPath } from '@/utils/notificationNav'

// 用 middleware 而不是 router.beforeEach：第一次載入的導覽在 app.vue 掛載前就跑完了
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.dev && to.path.startsWith('/sandbox')) return

  const { isAuthenticated, restoreSession } = useAuth()

  // 只看 cookie，不打 API，未登入的人開登入頁不會多送請求
  if (to.path === '/auth') {
    if (isAuthenticated.value) return navigateTo('/records', { replace: true })
    return
  }

  if (isAuthenticated.value || await restoreSession()) return

  rememberReturnPath(to.fullPath)
  loginHint.value = true
  return navigateTo('/auth', { replace: true })
})
