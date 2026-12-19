export const SESSION_MAX_AGE = 60 * 60 * 24 * 30

export function authCookieOptions() {
  return {
    path: '/',
    sameSite: 'lax' as const,
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === 'production'
  }
}
