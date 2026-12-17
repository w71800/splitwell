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
    avatar: groups.avatar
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
