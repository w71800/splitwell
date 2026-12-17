import { eq, or } from 'drizzle-orm'
import { db, ensureDb } from '../../db/client'
import { users } from '../../db/schema'
import { hashPassword } from '../../services/password'

export default defineEventHandler(async (event) => {
  await ensureDb()
  const body = await readBody<{ username?: string, email?: string, password?: string }>(event)
  const username = body?.username?.trim() || ''
  const email = body?.email?.trim().toLowerCase() || ''
  const password = body?.password || ''

  if (username.length < 1) {
    throw createError({ statusCode: 400, message: '請輸入名字' })
  }
  if (!email.includes('@')) {
    throw createError({ statusCode: 400, message: '電子信箱格式不正確' })
  }
  if (password.length < 4) {
    throw createError({ statusCode: 400, message: '密碼至少要 4 個字' })
  }

  const existing = await db.select({ id: users.id }).from(users)
    .where(or(eq(users.email, email), eq(users.username, username)))
    .limit(1)
  if (existing.length > 0) {
    throw createError({ statusCode: 409, message: '這個電子信箱或名字已經被使用' })
  }

  const { hash, salt } = await hashPassword(password)
  const id = crypto.randomUUID()
  await db.insert(users).values({
    id,
    email,
    username,
    displayName: username,
    passwordHash: hash,
    passwordSalt: salt,
    avatar: null,
    role: 'user',
    createdAt: Date.now()
  })

  return { id, email, displayName: username }
})
