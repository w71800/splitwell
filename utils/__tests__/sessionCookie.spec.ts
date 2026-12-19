import { describe, expect, it } from 'vitest'
import { SESSION_MAX_AGE, authCookieOptions } from '@/utils/sessionCookie'

describe('session cookie options', () => {
  it('keeps the auth flag for 30 days', () => {
    expect(SESSION_MAX_AGE).toBe(60 * 60 * 24 * 30)
    expect(authCookieOptions()).toMatchObject({
      path: '/',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE
    })
  })
})
