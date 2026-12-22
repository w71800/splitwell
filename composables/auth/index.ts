import { authCookieOptions } from '@/utils/sessionCookie'

export default function useAuth() {
  const authCookie = useCookie<string | null>('auth', {
    ...authCookieOptions(),
    encode: value => value ?? '',
    decode: value => value
  })

  if (import.meta.client) localStorage.removeItem('strapi_token')

  const clearToken = async () => {
    try {
      const { disablePushSubscription } = await import('@/composables/push')
      await disablePushSubscription().catch((error) => console.error(error))
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error('登出失敗')
    } finally {
      authCookie.value = null
    }
  }

  const restoreSession = async () => {
    if (authCookie.value === '1') return true
    try {
      const response = await fetch('/api/me')
      if (!response.ok) return false
      refreshCookie('auth')
      return true
    } catch {
      return false
    }
  }

  const isAuthenticated = computed(() => authCookie.value === '1')

  return {
    clearToken,
    restoreSession,
    isAuthenticated
  }
}
