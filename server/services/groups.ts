import { and, eq, inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { Group } from '@/types/types'
import { db, ensureDb } from '../db/client'
import { friendships, groupMembers, groups, users } from '../db/schema'
import { assertAvatarDataUrl } from './profile'

export interface CreateGroupInput {
  name: string
  memberIds?: string[]
}

export async function createGroup(userId: string, input: CreateGroupInput): Promise<Group> {
  await ensureDb()
  const name = input.name?.trim()
  if (!name) throw createError({ statusCode: 400, message: '請輸入群組名稱' })
  if (name.length > 40) throw createError({ statusCode: 400, message: '群組名稱不能超過 40 個字' })

  const memberIds = [...new Set((input.memberIds ?? []).filter(id => typeof id === 'string' && id && id !== userId))]
  if (memberIds.length) {
    const friendRows = await db.select({ friendId: friendships.friendId })
      .from(friendships)
      .where(and(eq(friendships.userId, userId), inArray(friendships.friendId, memberIds)))
    if (friendRows.length !== memberIds.length) {
      throw createError({ statusCode: 400, message: '只能把朋友加入群組' })
    }
  }

  const id = crypto.randomUUID()
  const allMemberIds = [userId, ...memberIds]
  await db.transaction(async (tx) => {
    await tx.insert(groups).values({
      id,
      name,
      avatar: null,
      createdAt: Date.now()
    })
    await tx.insert(groupMembers).values(allMemberIds.map(memberId => ({
      groupId: id,
      userId: memberId
    })))
  })

  const memberRows = await db.select({
    id: users.id,
    email: users.email,
    displayName: users.displayName,
    avatar: users.avatar
  }).from(users).where(inArray(users.id, allMemberIds))

  return {
    id,
    name,
    members: allMemberIds.flatMap(memberId => {
      const member = memberRows.find(row => row.id === memberId)
      return member ? [{
        id: member.id,
        displayName: member.displayName,
        email: member.email,
        avatar: member.avatar
      }] : []
    })
  }
}

export async function updateGroupAvatar(userId: string, groupId: string, avatar: string) {
  await ensureDb()
  assertAvatarDataUrl(avatar)
  const membership = await db.select({ groupId: groupMembers.groupId }).from(groupMembers).where(and(
    eq(groupMembers.groupId, groupId),
    eq(groupMembers.userId, userId)
  )).limit(1)
  if (!membership.length) throw createError({ statusCode: 404, message: '找不到這個群組' })

  await db.update(groups).set({ avatar }).where(eq(groups.id, groupId))
  return { id: groupId, avatar }
}
