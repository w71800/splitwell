export const AUTH_LOCK_WINDOW_MS = 15 * 60 * 1000
export const AUTH_LOCK_DURATION_MS = 15 * 60 * 1000
export const EMAIL_FAILURE_LIMIT = 8
export const IP_FAILURE_LIMIT = 20
export const AUTH_LOCK_MESSAGE = '嘗試次數過多，請稍後再試'

export type AuthLockState = {
  failures: number
  windowStartedAt: number
  lockedUntil: number | null
}

export function emailLockKey(email: string) {
  return `email:${email.trim().toLowerCase()}`
}

export function ipLockKey(ip: string) {
  return `ip:${ip.trim() || 'unknown'}`
}

export function isLocked(lockedUntil: number | null | undefined, now: number) {
  return Boolean(lockedUntil && lockedUntil > now)
}

export function nextFailureState(
  current: AuthLockState | null,
  now: number,
  limit: number
): AuthLockState {
  if (!current || now - current.windowStartedAt > AUTH_LOCK_WINDOW_MS) {
    return {
      failures: 1,
      windowStartedAt: now,
      lockedUntil: 1 >= limit ? now + AUTH_LOCK_DURATION_MS : null
    }
  }

  const failures = current.failures + 1
  return {
    failures,
    windowStartedAt: current.windowStartedAt,
    lockedUntil: failures >= limit ? now + AUTH_LOCK_DURATION_MS : current.lockedUntil
  }
}
