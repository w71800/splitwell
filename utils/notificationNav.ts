import type { AppNotification } from '@/types/types'

export const AUTH_RETURN_KEY = 'splitwell.authReturn'

export function notificationHref(item: Pick<AppNotification, 'type' | 'recordId'>) {
  if (item.type === 'record') return item.recordId ? `/records/${item.recordId}` : '/notifications'
  return '/friends'
}

export function isSafeReturnPath(path: string) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('://')) return false
  if (path === '/friends' || path === '/notifications') return true
  return /^\/records\/[A-Za-z0-9_-]+$/.test(path)
}

export function rememberReturnPath(path: string) {
  if (!isSafeReturnPath(path)) return
  sessionStorage.setItem(AUTH_RETURN_KEY, path)
}

export function takeReturnPath() {
  const path = sessionStorage.getItem(AUTH_RETURN_KEY)
  sessionStorage.removeItem(AUTH_RETURN_KEY)
  return path && isSafeReturnPath(path) ? path : ''
}
