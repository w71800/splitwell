import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import { MIGRATION } from './migration'
import { hashPassword } from '../services/password'

export type AppDatabase = LibSQLDatabase<typeof schema>

let ready: Promise<AppDatabase> | null = null

export function getFileDb() {
  ready ??= openFileDb()
  return ready
}

async function openFileDb() {
  const dataDir = path.join(process.cwd(), '.data')
  mkdirSync(dataDir, { recursive: true })
  const client = createClient({
    url: `file:${path.join(dataDir, 'app.sqlite')}`
  })
  const db = drizzle(client, { schema })
  await migrate(client)
  return db

  async function migrate(connection: typeof client) {
    await connection.execute('PRAGMA foreign_keys = ON')
    await connection.executeMultiple(MIGRATION)
    await addColumnIfMissing(connection, 'users', 'role', "role text NOT NULL DEFAULT 'user'")
    await addColumnIfMissing(connection, 'groups', 'cover', 'cover text')
    await addColumnIfMissing(connection, 'groups', 'cover_x', 'cover_x real NOT NULL DEFAULT 50')
    await addColumnIfMissing(connection, 'groups', 'cover_y', 'cover_y real NOT NULL DEFAULT 50')
    await dropUsernameColumn(connection)
    if (process.env.NODE_ENV !== 'production') await seedDevUsers(db)
  }
}

async function tableColumns(client: ReturnType<typeof createClient>, table: string) {
  const info = await client.execute(`PRAGMA table_info(${table})`)
  return info.rows.map((row) => {
    const record = row as unknown as { name?: unknown }
    return String(Array.isArray(row) ? row[1] : record.name)
  })
}

async function addColumnIfMissing(client: ReturnType<typeof createClient>, table: string, column: string, definition: string) {
  const columns = await tableColumns(client, table)
  if (!columns.includes(column)) await client.execute(`ALTER TABLE ${table} ADD COLUMN ${definition}`)
}

async function dropUsernameColumn(client: ReturnType<typeof createClient>) {
  const columns = await tableColumns(client, 'users')
  if (!columns.includes('username')) return

  await client.execute('PRAGMA foreign_keys = OFF')
  await client.execute('DROP TABLE IF EXISTS users_new')
  await client.execute(`
    CREATE TABLE users_new (
      id text PRIMARY KEY,
      email text NOT NULL UNIQUE,
      display_name text NOT NULL,
      password_hash text NOT NULL,
      password_salt text NOT NULL,
      avatar text,
      role text NOT NULL DEFAULT 'user',
      created_at integer NOT NULL
    )
  `)
  await client.execute(`
    INSERT INTO users_new (id, email, display_name, password_hash, password_salt, avatar, role, created_at)
    SELECT id, email, display_name, password_hash, password_salt, avatar, role, created_at FROM users
  `)
  await client.execute('DROP TABLE users')
  await client.execute('ALTER TABLE users_new RENAME TO users')
  await client.execute('PRAGMA foreign_keys = ON')
}

async function seedDevUsers(db: AppDatabase) {
  await ensureUser(db, {
    email: 'admin@admin.com',
    displayName: '管理員',
    password: 'admin',
    role: 'admin'
  })
  await db.update(schema.users).set({ role: 'admin' }).where(eq(schema.users.email, 'admin@admin.com'))
  await db.update(schema.users).set({ role: 'user' }).where(eq(schema.users.email, 'tester@tester.com'))
}

async function ensureUser(db: AppDatabase, input: { email: string, displayName: string, password: string, role?: string }) {
  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, input.email)).limit(1)
  if (existing[0]) return existing[0].id

  const { hash, salt } = await hashPassword(input.password)
  const id = crypto.randomUUID()
  await db.insert(schema.users).values({
    id,
    email: input.email,
    displayName: input.displayName,
    passwordHash: hash,
    passwordSalt: salt,
    avatar: null,
    role: input.role ?? 'user',
    createdAt: Date.now()
  })
  return id
}
