import { drizzle as drizzleD1 } from 'drizzle-orm/d1'
import type { LibSQLDatabase } from 'drizzle-orm/libsql'
import * as schema from './schema'
import { STATEMENTS } from './migration'

type AppDatabase = LibSQLDatabase<typeof schema>

declare global {
  interface ImportMeta {
    preset: string
  }
}

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}

interface D1Binding {
  prepare(query: string): D1Prepared
  exec(query: string): Promise<unknown>
}

const migrated = new WeakSet<D1Binding>()
const d1Databases = new WeakMap<D1Binding, AppDatabase>()
let localDb: AppDatabase | undefined

function cloudflareDatabase() {
  return (globalThis as { __env__?: { DB?: D1Binding } }).__env__?.DB
}

function databaseFromD1(database: D1Binding) {
  let db = d1Databases.get(database)
  if (!db) {
    db = drizzleD1(database as never, { schema }) as unknown as AppDatabase
    d1Databases.set(database, db)
  }
  return db
}

function currentDatabase() {
  const database = cloudflareDatabase()
  if (database) return databaseFromD1(database)
  if (localDb) return localDb
  throw new Error('資料庫還沒準備好')
}

async function columnNames(database: D1Binding, table: string) {
  const info = await database.prepare(`PRAGMA table_info(${table})`).all<{ name?: string }>()
  return info.results.map(row => String(row.name))
}

async function migrateD1(database: D1Binding) {
  if (migrated.has(database)) return
  for (const statement of STATEMENTS) await database.prepare(statement).run()
  const userColumns = await columnNames(database, 'users')
  if (!userColumns.includes('role')) {
    await database.prepare("ALTER TABLE users ADD COLUMN role text NOT NULL DEFAULT 'user'").run()
  }
  const groupColumns = await columnNames(database, 'groups')
  if (!groupColumns.includes('cover')) {
    await database.prepare('ALTER TABLE groups ADD COLUMN cover text').run()
  }
  if (!groupColumns.includes('cover_x')) {
    await database.prepare('ALTER TABLE groups ADD COLUMN cover_x real NOT NULL DEFAULT 50').run()
  }
  if (!groupColumns.includes('cover_y')) {
    await database.prepare('ALTER TABLE groups ADD COLUMN cover_y real NOT NULL DEFAULT 50').run()
  }
  migrated.add(database)
}

export async function ensureDb() {
  const database = cloudflareDatabase()
  if (database) {
    await migrateD1(database)
    return
  }
  if (localDb) return
  if (import.meta.preset !== 'cloudflare-pages') {
    const { getFileDb } = await import('./sqlite-file')
    localDb ??= await getFileDb()
    return
  }
  throw new Error('找不到 D1 binding DB')
}

export function setLocalDatabaseForTests(database: AppDatabase | undefined) {
  localDb = database
}

export const db = new Proxy({} as AppDatabase, {
  get(_target, prop) {
    const real = currentDatabase()
    if (prop === 'transaction' && cloudflareDatabase()) {
      return (callback: (tx: AppDatabase) => Promise<unknown>) => callback(real)
    }
    const value = real[prop as keyof AppDatabase]
    return typeof value === 'function' ? value.bind(real) : value
  }
})
