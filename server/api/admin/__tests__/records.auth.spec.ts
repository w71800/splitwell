/**
 * @vitest-environment node
 */
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { createEvent, createError, getQuery } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MIGRATION } from '../../../db/migration'
import { setLocalDatabaseForTests } from '../../../db/client'
import * as schema from '../../../db/schema'
import { requireAdmin } from '../../../services/session'

function makeEvent(cookie?: string, url = '/api/admin/records') {
  const req = new IncomingMessage(new Socket())
  req.url = url
  req.headers.cookie = cookie
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

async function openMemoryDb() {
  const client = createClient({ url: ':memory:' })
  await client.execute('PRAGMA foreign_keys = ON')
  await client.executeMultiple(MIGRATION)
  return drizzle(client, { schema })
}

describe('admin records API auth', () => {
  beforeEach(async () => {
    const db = await openMemoryDb()
    setLocalDatabaseForTests(db)
    const now = Date.now()
    await db.insert(schema.users).values([
      {
        id: 'admin-1',
        email: 'admin@admin.com',
        displayName: '管理員',
        passwordHash: 'hash',
        passwordSalt: 'salt',
        avatar: null,
        role: 'admin',
        createdAt: now
      },
      {
        id: 'user-1',
        email: 'user@example.com',
        displayName: '一般使用者',
        passwordHash: 'hash',
        passwordSalt: 'salt',
        avatar: null,
        role: 'user',
        createdAt: now
      }
    ])
    await db.insert(schema.sessions).values([
      { id: 'session-admin', userId: 'admin-1', expiresAt: now + 60_000 },
      { id: 'session-user', userId: 'user-1', expiresAt: now + 60_000 }
    ])
    await db.insert(schema.records).values({
      id: 'rec-1',
      title: '測試帳',
      value: 10,
      currency: 'TWD',
      splitor: 'equal',
      fullDate: '2026-12-25T00:00:00.000Z',
      groupId: null,
      isSettlement: false,
      createdAt: now
    })
    await db.insert(schema.recordParticipants).values({
      id: 'part-1',
      recordId: 'rec-1',
      userId: 'admin-1'
    })
    await db.insert(schema.recordPayers).values({
      id: 'payer-1',
      recordId: 'rec-1',
      userId: 'admin-1',
      paid: 10
    })
    await db.insert(schema.recordDivisions).values({
      id: 'div-1',
      recordId: 'rec-1',
      userId: 'admin-1',
      value: 1
    })
  })

  afterEach(() => {
    setLocalDatabaseForTests(undefined)
    vi.unstubAllGlobals()
  })

  it('rejects unauthenticated admin checks', async () => {
    await expect(requireAdmin(makeEvent())).rejects.toMatchObject({
      statusCode: 401
    })
  })

  it('rejects non-admin users', async () => {
    await expect(requireAdmin(makeEvent('session=session-user'))).rejects.toMatchObject({
      statusCode: 403
    })
  })

  it('allows admin users', async () => {
    await expect(requireAdmin(makeEvent('session=session-admin'))).resolves.toMatchObject({
      id: 'admin-1',
      role: 'admin'
    })
  })

  it('blocks the records endpoint unless the caller is admin', async () => {
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    vi.stubGlobal('getQuery', getQuery)
    vi.stubGlobal('createError', createError)

    const recordsHandler = (await import('../records/index.get')).default as (event: ReturnType<typeof makeEvent>) => Promise<unknown>
    const groupsHandler = (await import('../groups/index.get')).default as (event: ReturnType<typeof makeEvent>) => Promise<unknown>

    await expect(recordsHandler(makeEvent())).rejects.toMatchObject({ statusCode: 401 })
    await expect(groupsHandler(makeEvent())).rejects.toMatchObject({ statusCode: 401 })
    await expect(recordsHandler(makeEvent('session=session-user'))).rejects.toMatchObject({ statusCode: 403 })
    await expect(groupsHandler(makeEvent('session=session-user'))).rejects.toMatchObject({ statusCode: 403 })

    const page = await recordsHandler(makeEvent('session=session-admin')) as { total: number, items: Array<{ id: string }> }
    expect(page.total).toBe(1)
    expect(page.items[0]?.id).toBe('rec-1')
    await expect(groupsHandler(makeEvent('session=session-admin'))).resolves.toEqual([])
  })
})
