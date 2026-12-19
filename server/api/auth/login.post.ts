import { eq } from 'drizzle-orm'
import { db, ensureDb } from '../../db/client'
import { users } from '../../db/schema'
import { assertAuthNotLocked, clearEmailAuthFailures, recordAuthFailure } from '../../services/authLock'
import { clientIp } from '../../services/clientIp'
import { verifyPassword } from '../../services/password'
import { createSession, setSessionCookies } from '../../services/session'

export default defineEventHandler(async (event) => {
  await ensureDb()
  const body = await readBody<{ email?: string, identifier?: string, password?: string }>(event)
  const email = (body?.email || body?.identifier || '').trim().toLowerCase()
  const password = body?.password || ''
  if (!email || !password) {
    throw createError({ statusCode: 400, message: '請輸入電子信箱和密碼' })
  }

  const ip = clientIp(event)
  await assertAuthNotLocked(email, ip)

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1)
  const user = rows[0]
  const valid = user ? await verifyPassword(password, user.passwordHash, user.passwordSalt) : false
  if (!user || !valid) {
    await recordAuthFailure(email, ip)
    throw createError({ statusCode: 400, message: '電子信箱或密碼錯誤' })
  }

  await clearEmailAuthFailures(email)
  const token = await createSession(user.id)
  setSessionCookies(event, token)
  return { id: user.id, email: user.email, displayName: user.displayName }
})
