import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import { hashPassword } from '../services/password'

const dataDir = path.join(process.cwd(), '.data')
mkdirSync(dataDir, { recursive: true })

const client = createClient({
  url: `file:${path.join(dataDir, 'app.sqlite')}`
})

export const db = drizzle(client, { schema })

const MIGRATION = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  display_name text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  avatar text,
  role text NOT NULL DEFAULT 'user',
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS friendships (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS groups (
  id text PRIMARY KEY,
  name text NOT NULL,
  avatar text,
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id text NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS records (
  id text PRIMARY KEY,
  title text NOT NULL,
  value real NOT NULL,
  currency text NOT NULL,
  splitor text NOT NULL,
  full_date text NOT NULL,
  group_id text REFERENCES groups(id) ON DELETE SET NULL,
  is_settlement integer NOT NULL DEFAULT 0,
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS record_participants (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS record_participants_user_id ON record_participants(user_id);
CREATE INDEX IF NOT EXISTS record_participants_record_id ON record_participants(record_id);

CREATE TABLE IF NOT EXISTS record_tags (
  id text PRIMARY KEY,
  participant_id text NOT NULL REFERENCES record_participants(id) ON DELETE CASCADE,
  tag text NOT NULL
);

CREATE TABLE IF NOT EXISTS record_payers (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  paid real NOT NULL
);

CREATE TABLE IF NOT EXISTS record_divisions (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value real NOT NULL
);

CREATE TABLE IF NOT EXISTS friend_requests (
  id text PRIMARY KEY,
  from_user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL,
  created_at integer NOT NULL,
  responded_at integer
);

CREATE INDEX IF NOT EXISTS friend_requests_to_user ON friend_requests(to_user_id, status);
CREATE INDEX IF NOT EXISTS friend_requests_from_user ON friend_requests(from_user_id, status);

CREATE TABLE IF NOT EXISTS notifications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  actor_id text REFERENCES users(id) ON DELETE SET NULL,
  record_id text REFERENCES records(id) ON DELETE SET NULL,
  friend_request_id text REFERENCES friend_requests(id) ON DELETE SET NULL,
  read_at integer,
  created_at integer NOT NULL
);

CREATE INDEX IF NOT EXISTS notifications_user_created ON notifications(user_id, created_at);
`

let ready: Promise<void> | null = null

async function migrate() {
  await client.execute('PRAGMA foreign_keys = ON')
  await client.executeMultiple(MIGRATION)
  await addColumnIfMissing('users', 'role', "role text NOT NULL DEFAULT 'user'")
  await dropUsernameColumn()
  if (process.env.NODE_ENV !== 'production') await seedDevUsers()
}

async function tableColumns(table: string) {
  const info = await client.execute(`PRAGMA table_info(${table})`)
  return info.rows.map((row) => {
    const record = row as unknown as { name?: unknown }
    return String(Array.isArray(row) ? row[1] : record.name)
  })
}

async function addColumnIfMissing(table: string, column: string, definition: string) {
  const columns = await tableColumns(table)
  if (!columns.includes(column)) await client.execute(`ALTER TABLE ${table} ADD COLUMN ${definition}`)
}

async function dropUsernameColumn() {
  const columns = await tableColumns('users')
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

async function seedDevUsers() {
  await ensureUser({
    email: 'admin@admin.com',
    displayName: '管理員',
    password: 'admin',
    role: 'admin'
  })
  await db.update(schema.users).set({ role: 'admin' }).where(eq(schema.users.email, 'admin@admin.com'))
  await db.update(schema.users).set({ role: 'user' }).where(eq(schema.users.email, 'tester@tester.com'))
}

async function ensureUser(input: { email: string, displayName: string, password: string, role?: string }) {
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

export function ensureDb() {
  ready ??= migrate()
  return ready
}
