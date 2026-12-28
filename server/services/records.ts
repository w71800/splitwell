import { and, desc, eq, inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { Group, Record as SplitRecord, User } from '@/types/types'
import { isCurrencyCode, isSupportedCurrencyInput, normalizeCurrency } from '@/utils/currency'
import { normalizeRecordInputMoney, normalizeRecordMoney } from '@/utils/money'
import { getSettlementError, getSplitError } from '@/utils/utils'
import { db, ensureDb } from '../db/client'
import { notifyNewRecord } from './inbox'
import {
  groupMembers,
  groups,
  recordDivisions,
  recordParticipants,
  recordPayers,
  recordTags,
  records,
  users
} from '../db/schema'

const CURRENCIES = ['TWD', 'USD', 'JPY'] as const
const SPLITORS = ['equal', 'fixed', 'percentage', 'ratio'] as const

export interface RecordInput {
  title: string
  value: number
  currency: string
  fullDate: string
  splitor: string
  isSettlement?: boolean
  groupId?: string | null
  participants: { userId: string, tags?: string[] }[]
  payers: { userId: string, paid: number }[]
  divisions: { userId: string, value: number }[]
}

type UserRow = {
  id: string
  displayName: string
  email: string
  avatar: string | null
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    displayName: row.displayName,
    email: row.email,
    avatar: row.avatar
  }
}

function assertCurrency(currency: unknown) {
  if (currency == null || (typeof currency === 'string' && currency.trim() === '')) return
  if (typeof currency !== 'string' || !isCurrencyCode(currency.trim().toUpperCase())) {
    throw createError({ statusCode: 400, message: '幣別不正確' })
  }
}

function normalizeInput(input: RecordInput): RecordInput {
  const currency = input?.currency == null || String(input.currency).trim() === ''
    ? 'TWD'
    : String(input.currency).trim().toUpperCase()
  return normalizeRecordInputMoney({ ...input, currency })
}

function assertInput(input: RecordInput) {
  if (!input || typeof input.title !== 'string') {
    throw createError({ statusCode: 400, message: '帳目內容不完整' })
  }
  if (typeof input.value !== 'number' || Number.isNaN(input.value)) {
    throw createError({ statusCode: 400, message: '金額不正確' })
  }
  if (!isSupportedCurrencyInput(input.currency) || !CURRENCIES.includes(normalizeCurrency(input.currency) as typeof CURRENCIES[number])) {
    throw createError({ statusCode: 400, message: '幣別不正確' })
  }
  input.currency = normalizeCurrency(input.currency)
  if (!SPLITORS.includes(input.splitor as typeof SPLITORS[number])) {
    throw createError({ statusCode: 400, message: '分帳方式不正確' })
  }
  if (Number.isNaN(new Date(input.fullDate).getTime())) {
    throw createError({ statusCode: 400, message: '日期不正確' })
  }
  if (!input.participants?.length || !input.payers?.length || !input.divisions?.length) {
    throw createError({ statusCode: 400, message: '參與者或分帳資料不完整' })
  }
  if (input.isSettlement) {
    const settlementError = getSettlementError(input.value)
    if (settlementError) throw createError({ statusCode: 400, message: settlementError })
  } else {
    const splitError = getSplitError({
      value: input.value,
      splitor: input.splitor,
      divisions: input.divisions
    })
    if (splitError) throw createError({ statusCode: 400, message: splitError })
  }
}

async function assertUsersExist(ids: string[]) {
  const unique = [...new Set(ids)]
  const rows = await db.select({ id: users.id }).from(users).where(inArray(users.id, unique))
  if (rows.length !== unique.length) {
    throw createError({ statusCode: 400, message: '有參與者不存在' })
  }
}

async function assertGroup(groupId: string | null | undefined, userId: string) {
  if (!groupId) return
  const membership = await db.select({ groupId: groupMembers.groupId })
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
    .limit(1)
  if (membership.length === 0) {
    throw createError({ statusCode: 400, message: '你不是這個群組的成員' })
  }
}

async function replaceRecordChildren(executor: Pick<typeof db, 'insert' | 'delete'>, recordId: string, input: RecordInput) {
  await executor.delete(recordParticipants).where(eq(recordParticipants.recordId, recordId))
  await executor.delete(recordPayers).where(eq(recordPayers.recordId, recordId))
  await executor.delete(recordDivisions).where(eq(recordDivisions.recordId, recordId))

  const participantRows = input.participants.map(participant => ({
    id: crypto.randomUUID(),
    recordId,
    userId: participant.userId,
    tags: participant.tags ?? []
  }))

  if (participantRows.length) {
    await executor.insert(recordParticipants).values(participantRows.map(({ tags: _tags, ...row }) => row))
  }

  const tagRows = participantRows.flatMap(participant =>
    participant.tags.filter(tag => tag.trim() !== '').map(tag => ({
      id: crypto.randomUUID(),
      participantId: participant.id,
      tag
    }))
  )
  if (tagRows.length) await executor.insert(recordTags).values(tagRows)

  await executor.insert(recordPayers).values(input.payers.map(payer => ({
    id: crypto.randomUUID(),
    recordId,
    userId: payer.userId,
    paid: payer.paid
  })))

  await executor.insert(recordDivisions).values(input.divisions.map(division => ({
    id: crypto.randomUUID(),
    recordId,
    userId: division.userId,
    value: division.value
  })))
}

export async function createRecord(userId: string, rawInput: RecordInput) {
  await ensureDb()
  assertCurrency(rawInput?.currency)
  const input = normalizeInput(rawInput)
  assertInput(input)
  if (!input.participants.some(participant => participant.userId === userId)) {
    throw createError({ statusCode: 400, message: '帳目必須包含自己' })
  }
  const ids = [
    ...input.participants.map(participant => participant.userId),
    ...input.payers.map(payer => payer.userId),
    ...input.divisions.map(division => division.userId)
  ]
  await assertUsersExist(ids)
  await assertGroup(input.groupId, userId)

  const id = crypto.randomUUID()
  const createdAt = Date.now()
  await db.transaction(async (tx) => {
    await tx.insert(records).values({
      id,
      title: input.title,
      value: input.value,
      currency: input.currency,
      splitor: input.splitor,
      fullDate: new Date(input.fullDate).toISOString(),
      groupId: input.groupId ?? null,
      isSettlement: Boolean(input.isSettlement),
      createdAt
    })
    await replaceRecordChildren(tx, id, input)
  })
  await notifyNewRecord(userId, {
    id,
    title: input.title,
    value: input.value,
    currency: input.currency,
    isSettlement: Boolean(input.isSettlement),
    participants: input.participants,
    payers: input.payers,
    divisions: input.divisions
  })
  return { id, createdAt }
}

export async function updateRecord(userId: string, recordId: string, rawInput: RecordInput) {
  await ensureDb()
  assertCurrency(rawInput?.currency)
  const input = normalizeInput(rawInput)
  assertInput(input)
  await assertParticipant(userId, recordId)
  if (!input.participants.some(participant => participant.userId === userId)) {
    throw createError({ statusCode: 400, message: '帳目必須包含自己' })
  }
  const ids = [
    ...input.participants.map(participant => participant.userId),
    ...input.payers.map(payer => payer.userId),
    ...input.divisions.map(division => division.userId)
  ]
  await assertUsersExist(ids)
  await assertGroup(input.groupId, userId)

  await db.transaction(async (tx) => {
    await tx.update(records).set({
      title: input.title,
      value: input.value,
      currency: input.currency,
      splitor: input.splitor,
      fullDate: new Date(input.fullDate).toISOString(),
      groupId: input.groupId ?? null,
      isSettlement: Boolean(input.isSettlement)
    }).where(eq(records.id, recordId))
    await replaceRecordChildren(tx, recordId, input)
  })
  return recordId
}

export async function deleteRecord(userId: string, recordId: string) {
  await ensureDb()
  await assertParticipant(userId, recordId)
  await db.delete(records).where(eq(records.id, recordId))
}

async function assertParticipant(userId: string, recordId: string) {
  const rows = await db.select({ id: recordParticipants.id })
    .from(recordParticipants)
    .where(and(eq(recordParticipants.recordId, recordId), eq(recordParticipants.userId, userId)))
    .limit(1)
  if (rows.length === 0) {
    throw createError({ statusCode: 404, message: '找不到這筆帳目' })
  }
}

export async function listRecords(userId: string): Promise<Array<Omit<SplitRecord, 'fullDate'> & { fullDate: string }>> {
  await ensureDb()
  const participantRows = await db.select({ recordId: recordParticipants.recordId })
    .from(recordParticipants)
    .where(eq(recordParticipants.userId, userId))
  const recordIds = [...new Set(participantRows.map(row => row.recordId))]
  if (recordIds.length === 0) return []

  const recordRows = await db.select().from(records)
    .where(inArray(records.id, recordIds))
    .orderBy(desc(records.fullDate), desc(records.createdAt))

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
    displayName: users.displayName,
    email: users.email,
    avatar: users.avatar
  }).from(recordPayers)
    .innerJoin(users, eq(recordPayers.userId, users.id))
    .where(inArray(recordPayers.recordId, recordIds))

  const divisions = await db.select({
    recordId: recordDivisions.recordId,
    value: recordDivisions.value,
    userId: users.id,
    displayName: users.displayName,
    email: users.email,
    avatar: users.avatar
  }).from(recordDivisions)
    .innerJoin(users, eq(recordDivisions.userId, users.id))
    .where(inArray(recordDivisions.recordId, recordIds))

  const groupIds = [...new Set(recordRows.map(record => record.groupId).filter((id): id is string => Boolean(id)))]
  const groupRows = groupIds.length
    ? await db.select().from(groups).where(inArray(groups.id, groupIds))
    : []
  const memberRows = groupIds.length
    ? await db.select({
      groupId: groupMembers.groupId,
      userId: users.id,
      displayName: users.displayName,
      email: users.email,
      avatar: users.avatar
    }).from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(inArray(groupMembers.groupId, groupIds))
    : []

  const groupById = new Map<string, Group>(groupRows.map(group => [group.id, {
    id: group.id,
    name: group.name,
    avatar: group.avatar ?? undefined,
    cover: group.cover ?? undefined,
    coverX: group.coverX ?? 50,
    coverY: group.coverY ?? 50,
    members: memberRows.filter(member => member.groupId === group.id).map(member => ({
      id: member.userId,
      displayName: member.displayName,
      email: member.email,
      avatar: member.avatar
    }))
  }]))

  return recordRows.map(record => {
    const recordParticipantsRows = participants.filter(participant => participant.recordId === record.id)
    const payer = payers.find(item => item.recordId === record.id)
    return normalizeRecordMoney({
      id: record.id,
      title: record.title,
      value: record.value,
      currency: normalizeCurrency(record.currency),
      fullDate: record.fullDate,
      createdAt: record.createdAt,
      splitor: record.splitor as SplitRecord['splitor'],
      isSettlement: record.isSettlement,
      group: record.groupId ? groupById.get(record.groupId) ?? null : null,
      participants: recordParticipantsRows.map(participant => ({
        ...toUser({
          id: participant.userId,
          displayName: participant.displayName,
          email: participant.email,
          avatar: participant.avatar
        }),
        tags: tags.filter(tag => tag.participantId === participant.id).map(tag => tag.tag)
      })),
      divisions: divisions.filter(division => division.recordId === record.id).map(division => ({
        id: division.userId,
        displayName: division.displayName,
        avatar: division.avatar,
        value: division.value
      })),
      payers: {
        id: payer?.userId ?? '',
        displayName: payer?.displayName ?? '',
        email: payer?.email,
        avatar: payer?.avatar ?? null,
        paid: payer?.paid ?? 0
      }
    })
  })
}
