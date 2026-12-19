import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import { db, ensureDb } from '../db/client'
import { users } from '../db/schema'
import { hashPassword, verifyPassword } from './password'
import { deleteSessionsForUser } from './session'

export async function changeOwnPassword(userId: string, currentPassword: string, nextPassword: string) {
  await ensureDb()
  if (!currentPassword || !nextPassword) {
    throw createError({ statusCode: 400, message: '請輸入目前密碼和新密碼' })
  }
  if (nextPassword.length < 4) {
    throw createError({ statusCode: 400, message: '密碼至少要 4 個字' })
  }

  const rows = await db.select({
    passwordHash: users.passwordHash,
    passwordSalt: users.passwordSalt
  }).from(users).where(eq(users.id, userId)).limit(1)
  const user = rows[0]
  if (!user) throw createError({ statusCode: 401, message: '請先登入' })

  const valid = await verifyPassword(currentPassword, user.passwordHash, user.passwordSalt)
  if (!valid) {
    throw createError({ statusCode: 400, message: '目前密碼不正確' })
  }

  const { hash, salt } = await hashPassword(nextPassword)
  await db.update(users).set({
    passwordHash: hash,
    passwordSalt: salt
  }).where(eq(users.id, userId))
  await deleteSessionsForUser(userId)
  return { ok: true as const }
}
