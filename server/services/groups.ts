import { and, eq, inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { Group } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { friendships, groupMembers, groups, users } from '../db/schema'
import { assertAvatarDataUrl, assertCoverDataUrl } from './profile'

export interface CreateGroupInput {
  name: string
  memberIds?: string[]
}

export interface UpdateGroupInput {
  name?: string
  avatar?: string
  cover?: string
  coverX?: number
  coverY?: number
}

function normalizeGroupName(name: string | undefined) {
  const next = name?.trim() ?? ''
  if (!next) throw createError({ statusCode: 400, message: '請輸入群組名稱' })
  if (next.length > 40) throw createError({ statusCode: 400, message: '群組名稱不能超過 40 個字' })
  return next
}

function normalizeCoverPosition(value: number | undefined, fallback: number) {
  if (value === undefined) return fallback
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) {
    throw createError({ statusCode: 400, message: '封面位置不正確' })
  }
  return value
}

async function requireMembership(userId: string, groupId: string) {
  const membership = await db.select({ groupId: groupMembers.groupId }).from(groupMembers).where(and(
    eq(groupMembers.groupId, groupId),
    eq(groupMembers.userId, userId)
  )).limit(1)
  if (!membership.length) throw createError({ statusCode: 404, message: '找不到這個群組' })
}

async function assertFriendIds(userId: string, memberIds: string[]) {
  if (!memberIds.length) return
  const friendRows = await db.select({ friendId: friendships.friendId })
    .from(friendships)
    .where(and(eq(friendships.userId, userId), inArray(friendships.friendId, memberIds)))
  if (friendRows.length !== memberIds.length) {
    throw createError({ statusCode: 400, message: '只能把朋友加入群組' })
  }
}

async function loadGroup(groupId: string): Promise<Group> {
  const groupRows = await db.select({
    id: groups.id,
    name: groups.name,
    avatar: groups.avatar,
    cover: groups.cover,
    coverX: groups.coverX,
    coverY: groups.coverY
  }).from(groups).where(eq(groups.id, groupId)).limit(1)
  const group = groupRows[0]
  if (!group) throw createError({ statusCode: 404, message: '找不到這個群組' })

  const memberRows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    avatar: users.avatar
  }).from(groupMembers)
    .innerJoin(users, eq(groupMembers.userId, users.id))
    .where(eq(groupMembers.groupId, groupId))

  return {
    id: group.id,
    name: group.name,
    avatar: group.avatar ?? undefined,
    cover: group.cover ?? undefined,
    coverX: group.coverX ?? 50,
    coverY: group.coverY ?? 50,
    members: memberRows.map(member => ({
      id: member.id,
      displayName: member.displayName,
      email: member.email,
      avatar: member.avatar
    }))
  }
}

export async function createGroup(userId: string, input: CreateGroupInput): Promise<Group> {
  await ensureDb()
  const name = normalizeGroupName(input.name)

  const memberIds = [...new Set((input.memberIds ?? []).filter(id => typeof id === 'string' && id && id !== userId))]
  await assertFriendIds(userId, memberIds)

  const id = crypto.randomUUID()
  const allMemberIds = [userId, ...memberIds]
  await db.transaction(async (tx) => {
    await tx.insert(groups).values({
      id,
      name,
      avatar: null,
      cover: null,
      coverX: 50,
      coverY: 50,
      createdAt: Date.now()
    })
    await tx.insert(groupMembers).values(allMemberIds.map(memberId => ({
      groupId: id,
      userId: memberId
    })))
  })

  return loadGroup(id)
}

export async function updateGroup(userId: string, groupId: string, input: UpdateGroupInput) {
  await ensureDb()
  await requireMembership(userId, groupId)

  const patch: {
    name?: string
    avatar?: string
    cover?: string
    coverX?: number
    coverY?: number
  } = {}

  if (input.name !== undefined) patch.name = normalizeGroupName(input.name)
  if (input.avatar !== undefined) {
    assertAvatarDataUrl(input.avatar)
    patch.avatar = input.avatar
  }
  if (input.cover !== undefined) {
    assertCoverDataUrl(input.cover)
    patch.cover = input.cover
  }
  if (input.coverX !== undefined) patch.coverX = normalizeCoverPosition(input.coverX, 50)
  if (input.coverY !== undefined) patch.coverY = normalizeCoverPosition(input.coverY, 50)

  if (!Object.keys(patch).length) {
    throw createError({ statusCode: 400, message: '沒有可更新的內容' })
  }

  await db.update(groups).set(patch).where(eq(groups.id, groupId))
  return loadGroup(groupId)
}

export async function updateGroupAvatar(userId: string, groupId: string, avatar: string) {
  const group = await updateGroup(userId, groupId, { avatar })
  return { id: group.id, avatar: group.avatar ?? avatar }
}

export async function addGroupMembers(userId: string, groupId: string, memberIds: string[]) {
  await ensureDb()
  await requireMembership(userId, groupId)

  const nextIds = [...new Set(memberIds.filter(id => typeof id === 'string' && id && id !== userId))]
  if (!nextIds.length) throw createError({ statusCode: 400, message: '請選擇要加入的成員' })
  await assertFriendIds(userId, nextIds)

  const existing = await db.select({ userId: groupMembers.userId })
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), inArray(groupMembers.userId, nextIds)))
  const existingIds = new Set(existing.map(row => row.userId))
  const toAdd = nextIds.filter(id => !existingIds.has(id))
  if (toAdd.length) {
    await db.insert(groupMembers).values(toAdd.map(memberId => ({
      groupId,
      userId: memberId
    })))
  }

  return loadGroup(groupId)
}
