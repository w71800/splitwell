/**
 * @vitest-environment node
 */
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MIGRATION } from '../../db/migration'
import { setLocalDatabaseForTests } from '../../db/client'
import * as schema from '../../db/schema'
import { listAdminGroups, listAdminRecords } from '../adminRecords'

const usersSeed = {
  admin: { id: 'user-admin', email: 'admin@admin.com', displayName: '管理員', role: 'admin' },
  bob: { id: 'user-bob', email: 'bob@example.com', displayName: 'Bob', role: 'user' },
  cara: { id: 'user-cara', email: 'cara@example.com', displayName: 'Cara', role: 'user' }
}

async function openMemoryDb() {
  const client = createClient({ url: ':memory:' })
  await client.execute('PRAGMA foreign_keys = ON')
  await client.executeMultiple(MIGRATION)
  return drizzle(client, { schema })
}

async function seed(db: Awaited<ReturnType<typeof openMemoryDb>>) {
  const now = Date.now()
  for (const user of Object.values(usersSeed)) {
    await db.insert(schema.users).values({
      ...user,
      passwordHash: 'hash',
      passwordSalt: 'salt',
      avatar: null,
      createdAt: now
    })
  }

  await db.insert(schema.groups).values({
    id: 'group-trip',
    name: '旅行團',
    avatar: null,
    cover: null,
    coverX: 50,
    coverY: 50,
    createdAt: now
  })

  await insertRecord(db, {
    id: 'rec-dinner',
    title: '晚餐',
    value: 200,
    fullDate: '2026-12-18T00:00:00.000Z',
    createdAt: 50,
    groupId: 'group-trip',
    isSettlement: false,
    splitor: 'equal',
    participants: [usersSeed.admin.id, usersSeed.bob.id],
    payer: { userId: usersSeed.admin.id, paid: 200 },
    divisions: [
      { userId: usersSeed.admin.id, value: 1 },
      { userId: usersSeed.bob.id, value: 1 }
    ]
  })

  await insertRecord(db, {
    id: 'rec-lunch',
    title: '午餐便當',
    value: 300,
    fullDate: '2026-12-20T00:00:00.000Z',
    createdAt: 100,
    groupId: 'group-trip',
    isSettlement: false,
    splitor: 'equal',
    participants: [usersSeed.bob.id, usersSeed.cara.id],
    payer: { userId: usersSeed.bob.id, paid: 300 },
    divisions: [
      { userId: usersSeed.bob.id, value: 1 },
      { userId: usersSeed.cara.id, value: 1 }
    ]
  })

  await insertRecord(db, {
    id: 'rec-taxi',
    title: '計程車',
    value: 100,
    fullDate: '2026-12-22T00:00:00.000Z',
    createdAt: 200,
    groupId: null,
    isSettlement: false,
    splitor: 'fixed',
    participants: [usersSeed.admin.id, usersSeed.bob.id],
    payer: { userId: usersSeed.admin.id, paid: 100 },
    divisions: [
      { userId: usersSeed.admin.id, value: 40 },
      { userId: usersSeed.bob.id, value: 60 }
    ]
  })

  await insertRecord(db, {
    id: 'rec-settle',
    title: '結算 50 TWD',
    value: 50,
    fullDate: '2026-12-22T00:00:00.000Z',
    createdAt: 300,
    groupId: null,
    isSettlement: true,
    splitor: 'fixed',
    participants: [usersSeed.bob.id, usersSeed.cara.id],
    payer: { userId: usersSeed.cara.id, paid: 0 },
    divisions: [
      { userId: usersSeed.bob.id, value: 50 },
      { userId: usersSeed.cara.id, value: -50 }
    ]
  })
}

async function insertRecord(
  db: Awaited<ReturnType<typeof openMemoryDb>>,
  input: {
    id: string
    title: string
    value: number
    fullDate: string
    createdAt: number
    groupId: string | null
    isSettlement: boolean
    splitor: string
    participants: string[]
    payer: { userId: string, paid: number }
    divisions: { userId: string, value: number }[]
  }
) {
  await db.insert(schema.records).values({
    id: input.id,
    title: input.title,
    value: input.value,
    currency: 'TWD',
    splitor: input.splitor,
    fullDate: input.fullDate,
    groupId: input.groupId,
    isSettlement: input.isSettlement,
    createdAt: input.createdAt
  })
  await db.insert(schema.recordParticipants).values(input.participants.map(userId => ({
    id: `${input.id}-${userId}`,
    recordId: input.id,
    userId
  })))
  await db.insert(schema.recordPayers).values({
    id: `${input.id}-payer`,
    recordId: input.id,
    userId: input.payer.userId,
    paid: input.payer.paid
  })
  await db.insert(schema.recordDivisions).values(input.divisions.map(division => ({
    id: `${input.id}-div-${division.userId}`,
    recordId: input.id,
    userId: division.userId,
    value: division.value
  })))
}

describe('admin records ledger', () => {
  beforeEach(async () => {
    const db = await openMemoryDb()
    setLocalDatabaseForTests(db)
    await seed(db)
  })

  afterEach(() => {
    setLocalDatabaseForTests(undefined)
  })

  it('lists groups for the filter dropdown', async () => {
    await expect(listAdminGroups()).resolves.toEqual([
      { id: 'group-trip', name: '旅行團' }
    ])
  })

  it('sorts by fullDate desc then createdAt desc', async () => {
    const result = await listAdminRecords()
    expect(result.items.map(item => item.id)).toEqual([
      'rec-settle',
      'rec-taxi',
      'rec-lunch',
      'rec-dinner'
    ])
    expect(result.total).toBe(4)
    expect(result.totalPages).toBe(1)
  })

  it('filters by user as payer or participant', async () => {
    const asPayer = await listAdminRecords({ userId: usersSeed.bob.id })
    expect(asPayer.items.map(item => item.id).sort()).toEqual(['rec-dinner', 'rec-lunch', 'rec-settle', 'rec-taxi'])

    const asParticipantOnly = await listAdminRecords({ userId: usersSeed.cara.id })
    expect(asParticipantOnly.items.map(item => item.id).sort()).toEqual(['rec-lunch', 'rec-settle'])
  })

  it('filters by group and ungrouped records', async () => {
    const grouped = await listAdminRecords({ groupId: 'group-trip' })
    expect(grouped.items.map(item => item.id)).toEqual(['rec-lunch', 'rec-dinner'])

    const ungrouped = await listAdminRecords({ groupId: 'none' })
    expect(ungrouped.items.map(item => item.id)).toEqual(['rec-settle', 'rec-taxi'])
  })

  it('filters by record type', async () => {
    const settlements = await listAdminRecords({ type: 'settlement' })
    expect(settlements.items.map(item => item.id)).toEqual(['rec-settle'])

    const normal = await listAdminRecords({ type: 'record' })
    expect(normal.items.map(item => item.id)).toEqual(['rec-taxi', 'rec-lunch', 'rec-dinner'])
  })

  it('filters by keyword on title or id', async () => {
    const byTitle = await listAdminRecords({ q: '午餐' })
    expect(byTitle.items.map(item => item.id)).toEqual(['rec-lunch'])

    const byId = await listAdminRecords({ q: 'rec-taxi' })
    expect(byId.items.map(item => item.id)).toEqual(['rec-taxi'])
  })

  it('filters by date range', async () => {
    const result = await listAdminRecords({ from: '2026-12-20', to: '2026-12-22' })
    expect(result.items.map(item => item.id)).toEqual(['rec-settle', 'rec-taxi', 'rec-lunch'])
  })

  it('combines filters', async () => {
    const result = await listAdminRecords({
      userId: usersSeed.cara.id,
      groupId: 'none',
      type: 'settlement',
      q: '結算',
      from: '2026-12-22',
      to: '2026-12-22'
    })
    expect(result.items.map(item => item.id)).toEqual(['rec-settle'])
  })

  it('paginates and returns totals', async () => {
    const page1 = await listAdminRecords({ page: 1, pageSize: 2 })
    expect(page1.items.map(item => item.id)).toEqual(['rec-settle', 'rec-taxi'])
    expect(page1.total).toBe(4)
    expect(page1.page).toBe(1)
    expect(page1.pageSize).toBe(2)
    expect(page1.totalPages).toBe(2)

    const page2 = await listAdminRecords({ page: 2, pageSize: 2 })
    expect(page2.items.map(item => item.id)).toEqual(['rec-lunch', 'rec-dinner'])
  })

  it('returns raw signed settlement details', async () => {
    const result = await listAdminRecords({ q: 'rec-settle' })
    const record = result.items[0]
    expect(record).toMatchObject({
      id: 'rec-settle',
      title: '結算 50 TWD',
      note: null,
      value: 50,
      currency: 'TWD',
      splitor: 'fixed',
      isSettlement: true,
      group: null,
      participantCount: 2
    })
    expect(record.payer).toEqual({
      id: usersSeed.cara.id,
      displayName: 'Cara',
      paid: 0
    })
    expect(record.divisions).toEqual(expect.arrayContaining([
      { userId: usersSeed.bob.id, displayName: 'Bob', value: 50 },
      { userId: usersSeed.cara.id, displayName: 'Cara', value: -50 }
    ]))

    const cara = record.participants.find(share => share.userId === usersSeed.cara.id)
    const bob = record.participants.find(share => share.userId === usersSeed.bob.id)
    expect(cara).toMatchObject({
      paid: 0,
      shouldPay: -50,
      divisionValue: -50
    })
    expect(bob).toMatchObject({
      paid: 0,
      shouldPay: 50,
      divisionValue: 50
    })
    expect(cara?.net).toBe(50)
    expect(bob?.net).toBe(-50)
  })
})
