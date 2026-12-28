import { and, count, desc, eq, gte, inArray, isNull, like, lte, or, type SQL } from 'drizzle-orm'
import type {
  AdminGroupOption,
  AdminLedgerPage,
  AdminLedgerQuery,
  AdminLedgerRecord,
  AdminRecordParticipantShare,
  Record as SplitRecord
} from '@/types/types'
import { normalizeCurrency } from '@/utils/currency'
import { roundMoney } from '@/utils/money'
import { getDebts } from '@/utils/utils'
import { db, ensureDb } from '../db/client'
import {
  groups,
  recordDivisions,
  recordParticipants,
  recordPayers,
  recordTags,
  records,
  users
} from '../db/schema'

const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export async function listAdminGroups(): Promise<AdminGroupOption[]> {
  await ensureDb()
  return db.select({
    id: groups.id,
    name: groups.name
  }).from(groups).orderBy(groups.name)
}

export async function listAdminRecords(rawQuery: AdminLedgerQuery = {}): Promise<AdminLedgerPage> {
  await ensureDb()
  const query = normalizeQuery(rawQuery)
  const conditions: SQL[] = []

  if (query.userId) {
    const recordIds = await recordIdsForUser(query.userId)
    if (recordIds.length === 0) return emptyPage(query)
    conditions.push(inArray(records.id, recordIds))
  }

  if (query.groupId === 'none') {
    conditions.push(isNull(records.groupId))
  } else if (query.groupId) {
    conditions.push(eq(records.groupId, query.groupId))
  }

  if (query.type === 'record') conditions.push(eq(records.isSettlement, false))
  if (query.type === 'settlement') conditions.push(eq(records.isSettlement, true))

  if (query.q) {
    const pattern = `%${query.q}%`
    const keywordMatch = or(
      like(records.title, pattern),
      like(records.id, pattern)
    )
    if (keywordMatch) conditions.push(keywordMatch)
  }

  if (query.from) conditions.push(gte(records.fullDate, `${query.from}T00:00:00.000Z`))
  if (query.to) conditions.push(lte(records.fullDate, `${query.to}T23:59:59.999Z`))

  const where = conditions.length ? and(...conditions) : undefined
  const totalRows = where
    ? await db.select({ count: count() }).from(records).where(where)
    : await db.select({ count: count() }).from(records)
  const total = Number(totalRows[0]?.count ?? 0)
  const totalPages = total === 0 ? 0 : Math.ceil(total / query.pageSize)
  const offset = (query.page - 1) * query.pageSize

  const recordRows = where
    ? await db.select().from(records).where(where)
      .orderBy(desc(records.fullDate), desc(records.createdAt))
      .limit(query.pageSize)
      .offset(offset)
    : await db.select().from(records)
      .orderBy(desc(records.fullDate), desc(records.createdAt))
      .limit(query.pageSize)
      .offset(offset)

  return {
    items: await hydrateRecords(recordRows),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages
  }
}

function normalizeQuery(rawQuery: AdminLedgerQuery) {
  const page = Math.max(1, toPositiveInt(rawQuery.page, 1))
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, toPositiveInt(rawQuery.pageSize, DEFAULT_PAGE_SIZE)))
  const type = rawQuery.type === 'record' || rawQuery.type === 'settlement' ? rawQuery.type : 'all'
  return {
    userId: trimToUndefined(rawQuery.userId),
    groupId: trimToUndefined(rawQuery.groupId),
    type,
    q: trimToUndefined(rawQuery.q),
    from: normalizeDate(rawQuery.from),
    to: normalizeDate(rawQuery.to),
    page,
    pageSize
  }
}

function emptyPage(query: ReturnType<typeof normalizeQuery>): AdminLedgerPage {
  return {
    items: [],
    total: 0,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: 0
  }
}

async function recordIdsForUser(userId: string) {
  const [payerRows, participantRows, divisionRows] = await Promise.all([
    db.select({ recordId: recordPayers.recordId }).from(recordPayers).where(eq(recordPayers.userId, userId)),
    db.select({ recordId: recordParticipants.recordId }).from(recordParticipants).where(eq(recordParticipants.userId, userId)),
    db.select({ recordId: recordDivisions.recordId }).from(recordDivisions).where(eq(recordDivisions.userId, userId))
  ])
  return [...new Set([
    ...payerRows.map(row => row.recordId),
    ...participantRows.map(row => row.recordId),
    ...divisionRows.map(row => row.recordId)
  ])]
}

async function hydrateRecords(recordRows: Array<typeof records.$inferSelect>): Promise<AdminLedgerRecord[]> {
  const recordIds = recordRows.map(record => record.id)
  if (recordIds.length === 0) return []

  const participants = await db.select({
    id: recordParticipants.id,
    recordId: recordParticipants.recordId,
    userId: users.id,
    displayName: users.displayName,
    email: users.email,
    avatar: users.avatar
  }).from(recordParticipants)
    .innerJoin(users, eq(recordParticipants.userId, users.id))
    .where(inArray(recordParticipants.recordId, recordIds))

  const participantIds = participants.map(participant => participant.id)
  const tags = participantIds.length
    ? await db.select().from(recordTags).where(inArray(recordTags.participantId, participantIds))
    : []

  const payers = await db.select({
    recordId: recordPayers.recordId,
    paid: recordPayers.paid,
    userId: users.id,
    displayName: users.displayName
  }).from(recordPayers)
    .innerJoin(users, eq(recordPayers.userId, users.id))
    .where(inArray(recordPayers.recordId, recordIds))

  const divisions = await db.select({
    recordId: recordDivisions.recordId,
    value: recordDivisions.value,
    userId: users.id,
    displayName: users.displayName,
    avatar: users.avatar
  }).from(recordDivisions)
    .innerJoin(users, eq(recordDivisions.userId, users.id))
    .where(inArray(recordDivisions.recordId, recordIds))

  const groupIds = [...new Set(recordRows.map(record => record.groupId).filter((id): id is string => Boolean(id)))]
  const groupRows = groupIds.length
    ? await db.select({ id: groups.id, name: groups.name }).from(groups).where(inArray(groups.id, groupIds))
    : []
  const groupById = new Map(groupRows.map(group => [group.id, group]))

  return recordRows.map(record => {
    const recordParticipantsRows = participants.filter(participant => participant.recordId === record.id)
    const recordPayersRows = payers.filter(payer => payer.recordId === record.id)
    const recordDivisionsRows = divisions.filter(division => division.recordId === record.id)
    const firstPayer = recordPayersRows[0]
    const splitRecord = toSplitRecord(record, recordParticipantsRows, recordPayersRows, recordDivisionsRows, tags)
    const debts = safeDebts(splitRecord)
    const debtByUser = new Map(debts.map(debt => [debt.id, debt]))
    const paidByUser = new Map<string, number>()
    for (const payer of recordPayersRows) {
      paidByUser.set(payer.userId, (paidByUser.get(payer.userId) ?? 0) + Number(payer.paid))
    }
    const divisionByUser = new Map(recordDivisionsRows.map(division => [division.userId, Number(division.value)]))

    const shares: AdminRecordParticipantShare[] = recordParticipantsRows.map(participant => {
      const paid = paidByUser.get(participant.userId) ?? 0
      const debt = debtByUser.get(participant.userId)
      const shouldPay = debt?.shouldPay ?? 0
      const net = debt?.debt ?? roundMoney(paid - shouldPay)
      return {
        userId: participant.userId,
        displayName: participant.displayName,
        paid,
        shouldPay,
        net,
        divisionValue: divisionByUser.has(participant.userId) ? divisionByUser.get(participant.userId)! : null,
        tags: tags.filter(tag => tag.participantId === participant.id).map(tag => tag.tag)
      }
    })

    for (const division of recordDivisionsRows) {
      if (shares.some(share => share.userId === division.userId)) continue
      const paid = paidByUser.get(division.userId) ?? 0
      const debt = debtByUser.get(division.userId)
      shares.push({
        userId: division.userId,
        displayName: division.displayName,
        paid,
        shouldPay: debt?.shouldPay ?? 0,
        net: debt?.debt ?? roundMoney(paid - (debt?.shouldPay ?? 0)),
        divisionValue: Number(division.value),
        tags: []
      })
    }

    return {
      id: record.id,
      title: record.title,
      note: null,
      value: Number(record.value),
      currency: normalizeCurrency(record.currency),
      splitor: record.splitor as SplitRecord['splitor'],
      fullDate: record.fullDate,
      createdAt: record.createdAt,
      isSettlement: Boolean(record.isSettlement),
      group: record.groupId ? groupById.get(record.groupId) ?? { id: record.groupId, name: '' } : null,
      payer: firstPayer
        ? { id: firstPayer.userId, displayName: firstPayer.displayName, paid: Number(firstPayer.paid) }
        : null,
      payers: recordPayersRows.map(payer => ({
        id: payer.userId,
        displayName: payer.displayName,
        paid: Number(payer.paid)
      })),
      participantCount: recordParticipantsRows.length,
      participants: shares,
      divisions: recordDivisionsRows.map(division => ({
        userId: division.userId,
        displayName: division.displayName,
        value: Number(division.value)
      }))
    }
  })
}

function toSplitRecord(
  record: typeof records.$inferSelect,
  participants: Array<{ id: string, userId: string, displayName: string, email: string, avatar: string | null }>,
  payers: Array<{ userId: string, displayName: string, paid: number }>,
  divisions: Array<{ userId: string, displayName: string, avatar: string | null, value: number }>,
  tags: Array<{ participantId: string, tag: string }>
): SplitRecord {
  const payer = payers[0]
  return {
    id: record.id,
    title: record.title,
    value: Number(record.value),
    currency: normalizeCurrency(record.currency),
    fullDate: new Date(record.fullDate),
    createdAt: record.createdAt,
    splitor: record.splitor as SplitRecord['splitor'],
    isSettlement: Boolean(record.isSettlement),
    group: null,
    participants: participants.map(participant => ({
      id: participant.userId,
      displayName: participant.displayName,
      email: participant.email,
      avatar: participant.avatar,
      tags: tags.filter(tag => tag.participantId === participant.id).map(tag => tag.tag)
    })),
    divisions: divisions.map(division => ({
      id: division.userId,
      displayName: division.displayName,
      avatar: division.avatar,
      value: Number(division.value)
    })),
    payers: {
      id: payer?.userId ?? '',
      displayName: payer?.displayName ?? '',
      avatar: null,
      paid: Number(payer?.paid ?? 0)
    }
  }
}

function safeDebts(record: SplitRecord) {
  try {
    if (!record.splitor || !record.divisions.length) return []
    return getDebts(record)
  } catch {
    return []
  }
}

function trimToUndefined(value: unknown) {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

function normalizeDate(value: unknown) {
  const trimmed = trimToUndefined(value)
  if (!trimmed) return undefined
  return DATE_PATTERN.test(trimmed) ? trimmed : undefined
}

function toPositiveInt(value: unknown, fallback: number) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

