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
  username text NOT NULL UNIQUE,
  display_name text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  avatar text,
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
`

let ready: Promise<void> | null = null

async function migrate() {
  await client.execute('PRAGMA foreign_keys = ON')
  await client.executeMultiple(MIGRATION)
  if (process.env.NODE_ENV !== 'production') await seedDevUsers()
}

async function seedDevUsers() {
  const testerId = await ensureUser({
    email: 'tester@tester.com',
    username: 'tester',
    displayName: '測試帳號',
    password: '000000'
  })
  const friendId = await ensureUser({
    email: 'friend@tester.com',
    username: 'friend',
    displayName: '小華',
    password: '000000'
  })
  await db.insert(schema.friendships).values([
    { userId: testerId, friendId },
    { userId: friendId, friendId: testerId }
  ]).onConflictDoNothing()
}

async function ensureUser(input: { email: string, username: string, displayName: string, password: string }) {
  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, input.email)).limit(1)
  if (existing[0]) return existing[0].id

  const { hash, salt } = await hashPassword(input.password)
  const id = crypto.randomUUID()
  await db.insert(schema.users).values({
    id,
    email: input.email,
    username: input.username,
    displayName: input.displayName,
    passwordHash: hash,
    passwordSalt: salt,
    avatar: null,
    createdAt: Date.now()
  })
  return id
}

export function ensureDb() {
  ready ??= migrate()
  return ready
}
