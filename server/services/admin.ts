import { and, count, desc, eq, ne } from 'drizzle-orm'
import { createError } from 'h3'
import type { AdminUser } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { users } from '../db/schema'

export async function listUsers(): Promise<AdminUser[]> {
  await ensureDb()
  const rows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    role: users.role,
    createdAt: users.createdAt
  }).from(users).orderBy(desc(users.createdAt))
  return rows.map(toAdminUser)
}

export async function updateUserProfile(id: string, input: { email: string, displayName: string }): Promise<AdminUser> {
  await ensureDb()
  const displayName = input.displayName.trim()
  const email = input.email.trim().toLowerCase()
  if (displayName.length < 1) throw createError({ statusCode: 400, message: '請輸入識別名稱' })
  if (!email.includes('@')) throw createError({ statusCode: 400, message: '電子信箱格式不正確' })

  const current = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1)
  if (!current.length) throw createError({ statusCode: 404, message: '找不到這位使用者' })

  const taken = await db.select({ id: users.id }).from(users).where(and(
    eq(users.email, email),
    ne(users.id, id)
  )).limit(1)
  if (taken.length) throw createError({ statusCode: 409, message: '這個電子信箱已經被使用' })

  await db.update(users).set({ email, displayName }).where(eq(users.id, id))
  const rows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    role: users.role,
    createdAt: users.createdAt
  }).from(users).where(eq(users.id, id)).limit(1)
  const row = rows[0]
  if (!row) throw createError({ statusCode: 404, message: '找不到這位使用者' })
  return toAdminUser(row)
}

export async function updateUserRole(id: string, roleInput: string): Promise<AdminUser> {
  await ensureDb()
  const role = roleInput === 'admin' ? 'admin' : roleInput === 'user' ? 'user' : ''
  if (!role) throw createError({ statusCode: 400, message: '角色不正確' })

  const current = await db.select({
    id: users.id,
    role: users.role
  }).from(users).where(eq(users.id, id)).limit(1)
  const user = current[0]
  if (!user) throw createError({ statusCode: 404, message: '找不到這位使用者' })

  if (user.role === 'admin' && role === 'user') {
    const adminCount = await db.select({
      count: count()
    }).from(users).where(eq(users.role, 'admin'))
    if (Number(adminCount[0]?.count ?? 0) <= 1) {
      throw createError({ statusCode: 400, message: '至少要保留一位管理員' })
    }
  }

  await db.update(users).set({ role }).where(eq(users.id, id))
  const rows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    role: users.role,
    createdAt: users.createdAt
  }).from(users).where(eq(users.id, id)).limit(1)
  const row = rows[0]
  if (!row) throw createError({ statusCode: 404, message: '找不到這位使用者' })
  return toAdminUser(row)
}

function toAdminUser(row: { id: string, email: string, displayName: string, role: string, createdAt: number }): AdminUser {
  return {
    ...row,
    role: row.role === 'admin' ? 'admin' : 'user'
  }
}
