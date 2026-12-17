// 這個檔案不叫 notifications.ts。和 server/api/notifications 同名時，Nitro 會解析不到。
import { and, desc, eq, isNull } from 'drizzle-orm'
import { createError } from 'h3'
import type { AppNotification } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { notifications, users } from '../db/schema'

type RecordNotice = {
  id: string
  title: string
  value: number
  currency: string
  isSettlement: boolean
  participants: { userId: string }[]
  payers: { userId: string }[]
  divisions: { userId: string }[]
}

async function actorName(userId: string) {
  const rows = await db.select({ displayName: users.displayName }).from(users).where(eq(users.id, userId)).limit(1)
  return rows[0]?.displayName || '某人'
}

export async function notifyNewRecord(actorId: string, record: RecordNotice) {
  await ensureDb()
  const recipients = new Set<string>()
  for (const participant of record.participants) recipients.add(participant.userId)
  for (const payer of record.payers) recipients.add(payer.userId)
  for (const division of record.divisions) recipients.add(division.userId)
  recipients.delete(actorId)
  if (recipients.size === 0) return

  const name = await actorName(actorId)
  const kind = record.isSettlement ? '結算' : '帳目'
  const titleText = record.title.trim() || '未命名'
  const now = Date.now()
  await db.insert(notifications).values([...recipients].map(userId => ({
    id: crypto.randomUUID(),
    userId,
    type: 'record',
    title: `${name} 新增了一筆${kind}`,
    body: `${titleText}（${record.currency} ${record.value}）`,
    actorId,
    recordId: record.id,
    friendRequestId: null,
    readAt: null,
    createdAt: now
  })))
}

export async function notifyFriendRequest(input: { requestId: string, fromUserId: string, toUserId: string }) {
  await ensureDb()
  const name = await actorName(input.fromUserId)
  await db.insert(notifications).values({
    id: crypto.randomUUID(),
    userId: input.toUserId,
    type: 'friend_request',
    title: `${name} 想加你為好友`,
    body: '到朋友頁面接受或拒絕這份邀請',
    actorId: input.fromUserId,
    recordId: null,
    friendRequestId: input.requestId,
    readAt: null,
    createdAt: Date.now()
  })
}

export async function notifyFriendAccepted(input: { requestId: string, fromUserId: string, toUserId: string }) {
  await ensureDb()
  const name = await actorName(input.toUserId)
  await db.insert(notifications).values({
    id: crypto.randomUUID(),
    userId: input.fromUserId,
    type: 'friend_accepted',
    title: `${name} 接受了好友邀請`,
    body: '你們現在可以一起分帳',
    actorId: input.toUserId,
    recordId: null,
    friendRequestId: input.requestId,
    readAt: null,
    createdAt: Date.now()
  })
}

function toNotification(row: typeof notifications.$inferSelect): AppNotification {
  return {
    id: row.id,
    type: row.type as AppNotification['type'],
    title: row.title,
    body: row.body,
    recordId: row.recordId,
    friendRequestId: row.friendRequestId,
    readAt: row.readAt,
    createdAt: row.createdAt
  }
}

export async function listNotifications(userId: string) {
  await ensureDb()
  const rows = await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50)
  const unreadRows = await db.select({ id: notifications.id }).from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
  return {
    items: rows.map(toNotification),
    unreadCount: unreadRows.length
  }
}

export async function markNotificationsRead(userId: string, input: { id?: string, all?: boolean }) {
  await ensureDb()
  const now = Date.now()
  if (input.all) {
    await db.update(notifications).set({ readAt: now }).where(and(
      eq(notifications.userId, userId),
      isNull(notifications.readAt)
    ))
    return { updated: true }
  }
  if (!input.id) throw createError({ statusCode: 400, message: '請指定要標成已讀的通知' })
  const rows = await db.select({ id: notifications.id }).from(notifications).where(and(
    eq(notifications.id, input.id),
    eq(notifications.userId, userId)
  )).limit(1)
  if (!rows.length) throw createError({ statusCode: 404, message: '找不到這則通知' })
  await db.update(notifications).set({ readAt: now }).where(eq(notifications.id, input.id))
  return { updated: true }
}
