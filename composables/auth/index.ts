export default function useAuth() {
  const authCookie = useCookie<string | null>('auth', {
    encode: value => value ?? '',
    decode: value => value
  })

  if (import.meta.client) localStorage.removeItem('strapi_token')

  const clearToken = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      authCookie.value = null
    }
  }

  const isAuthenticated = computed(() => authCookie.value === '1')

  return {
    clearToken,
    isAuthenticated
  }
}
