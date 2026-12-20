import { integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  passwordSalt: text('password_salt').notNull(),
  avatar: text('avatar'),
  role: text('role').notNull().default('user'),
  createdAt: integer('created_at').notNull()
})

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: integer('expires_at').notNull()
})

export const authLocks = sqliteTable('auth_locks', {
  key: text('key').primaryKey(),
  failures: integer('failures').notNull(),
  windowStartedAt: integer('window_started_at').notNull(),
  lockedUntil: integer('locked_until')
})

export const passwordResets = sqliteTable('password_resets', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  codeHash: text('code_hash').notNull(),
  codeSalt: text('code_salt').notNull(),
  ticketHash: text('ticket_hash'),
  expiresAt: integer('expires_at').notNull(),
  verifiedAt: integer('verified_at'),
  usedAt: integer('used_at'),
  createdAt: integer('created_at').notNull()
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
  cover: text('cover'),
  coverX: real('cover_x').notNull().default(50),
  coverY: real('cover_y').notNull().default(50),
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

export const friendRequests = sqliteTable('friend_requests', {
  id: text('id').primaryKey(),
  fromUserId: text('from_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  toUserId: text('to_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text('status').notNull(),
  createdAt: integer('created_at').notNull(),
  respondedAt: integer('responded_at')
})

export const pushSubscriptions = sqliteTable('push_subscriptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  endpoint: text('endpoint').notNull().unique(),
  p256dh: text('p256dh').notNull(),
  auth: text('auth').notNull(),
  userAgent: text('user_agent'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull()
})

export const dismissedPrompts = sqliteTable('dismissed_prompts', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  promptId: text('prompt_id').notNull(),
  dismissedAt: integer('dismissed_at').notNull()
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.promptId] })
}))

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  actorId: text('actor_id').references(() => users.id, { onDelete: 'set null' }),
  recordId: text('record_id').references(() => records.id, { onDelete: 'set null' }),
  friendRequestId: text('friend_request_id').references(() => friendRequests.id, { onDelete: 'set null' }),
  readAt: integer('read_at'),
  createdAt: integer('created_at').notNull()
})
