import { integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  passwordSalt: text('password_salt').notNull(),
  avatar: text('avatar'),
  createdAt: integer('created_at').notNull()
})

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: integer('expires_at').notNull()
})

export const friendships = sqliteTable('friendships', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  friendId: text('friend_id').notNull().references(() => users.id, { onDelete: 'cascade' })
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.friendId] })
}))

export const groups = sqliteTable('groups', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  avatar: text('avatar'),
  createdAt: integer('created_at').notNull()
})

export const groupMembers = sqliteTable('group_members', {
  groupId: text('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' })
}, table => ({
  pk: primaryKey({ columns: [table.groupId, table.userId] })
}))

export const records = sqliteTable('records', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  value: real('value').notNull(),
  currency: text('currency').notNull(),
  splitor: text('splitor').notNull(),
  fullDate: text('full_date').notNull(),
  groupId: text('group_id').references(() => groups.id, { onDelete: 'set null' }),
  isSettlement: integer('is_settlement', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull()
})

export const recordParticipants = sqliteTable('record_participants', {
  id: text('id').primaryKey(),
  recordId: text('record_id').notNull().references(() => records.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' })
})

export const recordTags = sqliteTable('record_tags', {
  id: text('id').primaryKey(),
  participantId: text('participant_id').notNull().references(() => recordParticipants.id, { onDelete: 'cascade' }),
  tag: text('tag').notNull()
})

export const recordPayers = sqliteTable('record_payers', {
  id: text('id').primaryKey(),
  recordId: text('record_id').notNull().references(() => records.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paid: real('paid').notNull()
})

export const recordDivisions = sqliteTable('record_divisions', {
  id: text('id').primaryKey(),
  recordId: text('record_id').notNull().references(() => records.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  value: real('value').notNull()
})
