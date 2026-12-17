import { and, desc, eq, inArray, like, ne, or } from 'drizzle-orm'
import { createError } from 'h3'
import type { FriendRequestView, UserSearchHit } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { friendRequests, friendships, users } from '../db/schema'
import { notifyFriendAccepted, notifyFriendRequest } from './inbox'

const publicUser = {
  id: users.id,
  username: users.username,
  displayName: users.displayName,
  email: users.email,
  avatar: users.avatar
}

function cleanQuery(query: string) {
  return query.trim().replace(/[%_]/g, '')
}

export async function searchUsers(userId: string, query: string): Promise<UserSearchHit[]> {
  await ensureDb()
  const q = cleanQuery(query)
  if (!q) return []
  const pattern = `%${q}%`
  const rows = await db.select(publicUser).from(users).where(and(
    ne(users.id, userId),
    or(
      like(users.username, pattern),
      like(users.displayName, pattern),
      like(users.email, pattern.toLowerCase())
    )
  )).limit(20)
  if (!rows.length) return []

  const ids = rows.map(row => row.id)
  const friendRows = await db.select({ friendId: friendships.friendId }).from(friendships).where(and(
    eq(friendships.userId, userId),
    inArray(friendships.friendId, ids)
  ))
  const friendIds = new Set(friendRows.map(row => row.friendId))
  const pending = await db.select().from(friendRequests).where(and(
    eq(friendRequests.status, 'pending'),
    or(
      and(eq(friendRequests.fromUserId, userId), inArray(friendRequests.toUserId, ids)),
      and(eq(friendRequests.toUserId, userId), inArray(friendRequests.fromUserId, ids))
    )
  ))

  return rows.filter(row => !friendIds.has(row.id)).map(row => {
    const outgoing = pending.find(request => request.fromUserId === userId && request.toUserId === row.id)
    const incoming = pending.find(request => request.toUserId === userId && request.fromUserId === row.id)
    return {
      id: row.id,
      displayName: row.displayName,
      username: row.username,
      email: row.email,
      avatar: row.avatar,
      requestStatus: outgoing ? 'outgoing' as const : incoming ? 'incoming' as const : 'none' as const,
      requestId: outgoing?.id ?? incoming?.id ?? null
    }
  })
}

async function findPending(fromUserId: string, toUserId: string) {
  const rows = await db.select().from(friendRequests).where(and(
    eq(friendRequests.fromUserId, fromUserId),
    eq(friendRequests.toUserId, toUserId),
    eq(friendRequests.status, 'pending')
  )).limit(1)
  return rows[0] ?? null
}

export async function createFriendRequest(fromUserId: string, toUserId: string) {
  await ensureDb()
  if (!toUserId) throw createError({ statusCode: 400, message: '請選擇要邀請的人' })
  if (fromUserId === toUserId) throw createError({ statusCode: 400, message: '不能邀請自己' })

  const target = await db.select({ id: users.id }).from(users).where(eq(users.id, toUserId)).limit(1)
  if (!target.length) throw createError({ statusCode: 404, message: '找不到這位使用者' })

  const already = await db.select({ friendId: friendships.friendId }).from(friendships).where(and(
    eq(friendships.userId, fromUserId),
    eq(friendships.friendId, toUserId)
  )).limit(1)
  if (already.length) throw createError({ statusCode: 400, message: '你們已經是好友' })

  const outgoing = await findPending(fromUserId, toUserId)
  if (outgoing) throw createError({ statusCode: 400, message: '邀請已經送出，等待對方同意' })

  const incoming = await findPending(toUserId, fromUserId)
  if (incoming) {
    await acceptFriendRequest(fromUserId, incoming.id)
    return { id: incoming.id, status: 'accepted' as const }
  }

  const id = crypto.randomUUID()
  await db.insert(friendRequests).values({
    id,
    fromUserId,
    toUserId,
    status: 'pending',
    createdAt: Date.now(),
    respondedAt: null
  })
  await notifyFriendRequest({ requestId: id, fromUserId, toUserId })
  return { id, status: 'pending' as const }
}

async function requireIncomingRequest(userId: string, requestId: string) {
  const rows = await db.select().from(friendRequests).where(eq(friendRequests.id, requestId)).limit(1)
  const request = rows[0]
  if (!request) throw createError({ statusCode: 404, message: '找不到這份邀請' })
  if (request.toUserId !== userId) throw createError({ statusCode: 403, message: '只有收到邀請的人能回應' })
  if (request.status !== 'pending') throw createError({ statusCode: 400, message: '這份邀請已經處理過了' })
  return request
}

export async function acceptFriendRequest(userId: string, requestId: string) {
  await ensureDb()
  const request = await requireIncomingRequest(userId, requestId)
  const pairs = [
    { userId: request.fromUserId, friendId: request.toUserId },
    { userId: request.toUserId, friendId: request.fromUserId }
  ]
  await db.transaction(async (tx) => {
    await tx.update(friendRequests).set({
      status: 'accepted',
      respondedAt: Date.now()
    }).where(eq(friendRequests.id, request.id))
    for (const pair of pairs) {
      const existing = await tx.select({ friendId: friendships.friendId }).from(friendships).where(and(
        eq(friendships.userId, pair.userId),
        eq(friendships.friendId, pair.friendId)
      )).limit(1)
      if (!existing.length) await tx.insert(friendships).values(pair)
    }
  })
  await notifyFriendAccepted({
    requestId: request.id,
    fromUserId: request.fromUserId,
    toUserId: request.toUserId
  })
  return { id: request.id, status: 'accepted' as const }
}

export async function rejectFriendRequest(userId: string, requestId: string) {
  await ensureDb()
  const request = await requireIncomingRequest(userId, requestId)
  await db.update(friendRequests).set({
    status: 'rejected',
    respondedAt: Date.now()
  }).where(eq(friendRequests.id, request.id))
  return { id: request.id, status: 'rejected' as const }
}

async function listSide(userId: string, direction: 'incoming' | 'outgoing'): Promise<FriendRequestView[]> {
  const isIncoming = direction === 'incoming'
  const rows = await db.select({
    id: friendRequests.id,
    createdAt: friendRequests.createdAt,
    userId: users.id,
    displayName: users.displayName,
    username: users.username,
    avatar: users.avatar
  }).from(friendRequests)
    .innerJoin(users, eq(isIncoming ? friendRequests.fromUserId : friendRequests.toUserId, users.id))
    .where(and(
      eq(isIncoming ? friendRequests.toUserId : friendRequests.fromUserId, userId),
      eq(friendRequests.status, 'pending')
    ))
    .orderBy(desc(friendRequests.createdAt))
  return rows
}

export async function listFriendRequests(userId: string) {
  await ensureDb()
  const [incoming, outgoing] = await Promise.all([
    listSide(userId, 'incoming'),
    listSide(userId, 'outgoing')
  ])
  return { incoming, outgoing }
}
