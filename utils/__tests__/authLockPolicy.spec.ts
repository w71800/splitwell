import { describe, expect, it } from 'vitest'
import {
  AUTH_LOCK_DURATION_MS,
  AUTH_LOCK_WINDOW_MS,
  emailLockKey,
  isLocked,
  nextFailureState
} from '@/utils/authLockPolicy'

describe('auth lock policy', () => {
  it('normalizes email lock keys', () => {
    expect(emailLockKey(' Admin@Admin.com ')).toBe('email:admin@admin.com')
  })

  it('locks after reaching the failure limit', () => {
    const now = 1_000
    let state = nextFailureState(null, now, 3)
    state = nextFailureState(state, now + 1, 3)
    expect(isLocked(state.lockedUntil, now + 1)).toBe(false)
    state = nextFailureState(state, now + 2, 3)
    expect(state.failures).toBe(3)
    expect(state.lockedUntil).toBe(now + 2 + AUTH_LOCK_DURATION_MS)
    expect(isLocked(state.lockedUntil, now + 2)).toBe(true)
  })

  it('resets the counter after the window expires', () => {
    const started = nextFailureState(null, 1_000, 8)
    const next = nextFailureState(started, 1_000 + AUTH_LOCK_WINDOW_MS + 1, 8)
    expect(next.failures).toBe(1)
    expect(next.lockedUntil).toBeNull()
  })
})
