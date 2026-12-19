import { eq, inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { User } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { friendships, groupMembers, groups, users } from '../db/schema'

export async function getProfile(userId: string): Promise<User> {
  await ensureDb()
  const userRows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    avatar: users.avatar,
    role: users.role
  }).from(users).where(eq(users.id, userId)).limit(1)
  const user = userRows[0]
  if (!user) throw createError({ statusCode: 401, message: '請先登入' })

  const friendRows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    avatar: users.avatar
  }).from(friendships)
    .innerJoin(users, eq(friendships.friendId, users.id))
    .where(eq(friendships.userId, userId))

  const memberships = await db.select({
    id: groups.id,
    name: groups.name,
    avatar: groups.avatar,
    cover: groups.cover,
    coverX: groups.coverX,
    coverY: groups.coverY
  }).from(groupMembers)
    .innerJoin(groups, eq(groupMembers.groupId, groups.id))
    .where(eq(groupMembers.userId, userId))

  const groupIds = memberships.map(group => group.id)
  const memberRows = groupIds.length
    ? await db.select({
      groupId: groupMembers.groupId,
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      avatar: users.avatar
    }).from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(inArray(groupMembers.groupId, groupIds))
    : []

  return {
    id: user.id,
    displayName: user.displayName,
    email: user.email,
    avatar: user.avatar,
    role: user.role === 'admin' ? 'admin' as const : 'user' as const,
    friends: friendRows.map(friend => ({
      id: friend.id,
      displayName: friend.displayName,
      email: friend.email,
      avatar: friend.avatar
    })),
    groups: memberships.map(group => ({
      id: group.id,
      name: group.name,
      avatar: group.avatar ?? undefined,
      cover: group.cover ?? undefined,
      coverX: group.coverX ?? 50,
      coverY: group.coverY ?? 50,
      members: memberRows
        .filter(member => member.groupId === group.id)
        .map(member => ({
          id: member.id,
          displayName: member.displayName,
          email: member.email,
          avatar: member.avatar
        }))
    }))
  }
}

const AVATAR_DATA_URL = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/
const MAX_AVATAR_LENGTH = 1_500_000
const MAX_COVER_LENGTH = 3_000_000

export function assertAvatarDataUrl(avatar: string) {
  if (!AVATAR_DATA_URL.test(avatar) || avatar.length > MAX_AVATAR_LENGTH) {
    throw createError({ statusCode: 400, message: '圖片格式不正確' })
  }
}

export function assertCoverDataUrl(cover: string) {
  if (!AVATAR_DATA_URL.test(cover) || cover.length > MAX_COVER_LENGTH) {
    throw createError({ statusCode: 400, message: '圖片格式不正確' })
  }
}

export async function updateOwnProfile(userId: string, input: { displayName?: string, avatar?: string }) {
  await ensureDb()
  const patch: { displayName?: string, avatar?: string } = {}

  if (input.displayName !== undefined) {
    const displayName = input.displayName.trim()
    if (displayName.length < 1) throw createError({ statusCode: 400, message: '請輸入識別名稱' })
    if (displayName.length > 40) throw createError({ statusCode: 400, message: '識別名稱最多 40 個字' })
    patch.displayName = displayName
  }

  if (input.avatar !== undefined) {
    assertAvatarDataUrl(input.avatar)
    patch.avatar = input.avatar
  }

  if (!patch.displayName && !patch.avatar) {
    throw createError({ statusCode: 400, message: '沒有可更新的內容' })
  }

  await db.update(users).set(patch).where(eq(users.id, userId))
  return getProfile(userId)
}
