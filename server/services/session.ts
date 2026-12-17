import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, setCookie } from 'h3'
import { eq } from 'drizzle-orm'
import { db, ensureDb } from '../db/client'
import { sessions, users } from '../db/schema'

const SESSION_COOKIE = 'session'
const AUTH_COOKIE = 'auth'
const MAX_AGE = 60 * 60 * 24 * 30

function cookieOptions() {
  return {
    path: '/',
    sameSite: 'lax' as const,
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === 'production'
  }
}

export function setSessionCookies(event: H3Event, token: string) {
  setCookie(event, SESSION_COOKIE, token, { ...cookieOptions(), httpOnly: true })
  setCookie(event, AUTH_COOKIE, '1', { ...cookieOptions(), httpOnly: false })
}

export function clearSessionCookies(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
  deleteCookie(event, AUTH_COOKIE, { path: '/' })
}

export async function createSession(userId: string) {
  await ensureDb()
  const id = crypto.randomUUID()
  await db.insert(sessions).values({
    id,
    userId,
    expiresAt: Date.now() + MAX_AGE * 1000
  })
  return id
}

export async function deleteSession(token: string | undefined) {
  if (!token) return
  await ensureDb()
  await db.delete(sessions).where(eq(sessions.id, token))
}

export async function requireUser(event: H3Event) {
  await ensureDb()
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) {
    throw createError({ statusCode: 401, message: '請先登入' })
  }

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      displayName: users.displayName,
      avatar: users.avatar,
      role: users.role,
      expiresAt: sessions.expiresAt
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, token))
    .limit(1)

  const session = rows[0]
  if (!session || session.expiresAt < Date.now()) {
    await deleteSession(token)
    clearSessionCookies(event)
    throw createError({ statusCode: 401, message: '登入已過期' })
  }

  return {
    id: session.id,
    email: session.email,
    username: session.username,
    displayName: session.displayName,
    avatar: session.avatar,
    role: session.role === 'admin' ? 'admin' as const : 'user' as const
  }
}

export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event)
  if (user.role !== 'admin') {
    throw createError({ statusCode: 403, message: '沒有後台權限' })
  }
  return user
}
