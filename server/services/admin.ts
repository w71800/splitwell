import { desc } from 'drizzle-orm'
import type { AdminUser } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { users } from '../db/schema'

export async function listUsers(): Promise<AdminUser[]> {
  await ensureDb()
  const rows = await db.select({
    id: users.id,
    email: users.email,
    username: users.username,
    displayName: users.displayName,
    role: users.role,
    createdAt: users.createdAt
  }).from(users).orderBy(desc(users.createdAt))
  return rows.map(row => ({
    ...row,
    role: row.role === 'admin' ? 'admin' : 'user'
  }))
}
