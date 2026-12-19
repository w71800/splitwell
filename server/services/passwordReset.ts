import { and, desc, eq, isNull } from 'drizzle-orm'
import { createError } from 'h3'
import {
  generateResetCode,
  isResetCodeFormat,
  normalizeResetCode,
  RESET_CODE_TTL_MS
} from '../../utils/resetCode'
import { db, ensureDb } from '../db/client'
import { passwordResets, sessions, users } from '../db/schema'
import { assertAuthNotLocked, clearEmailAuthFailures, recordAuthFailure } from './authLock'
import { hashPassword, verifyPassword } from './password'

const INVALID_CODE_MESSAGE = '重設碼不正確或已過期'
const INVALID_TICKET_MESSAGE = '重設已失效，請重新驗證重設碼'

function toHex(bytes: Uint8Array) {
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

async function hashTicket(ticket: string) {
  const bits = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ticket))
  return toHex(new Uint8Array(bits))
}

function createTicket() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)))
}

async function invalidateOpenResets(userId: string, now: number) {
  await db.update(passwordResets).set({ usedAt: now }).where(and(
    eq(passwordResets.userId, userId),
    isNull(passwordResets.usedAt)
  ))
}

export async function issuePasswordReset(userId: string) {
  await ensureDb()
  const rows = await db.select({
    id: users.id,
    displayName: users.displayName
  }).from(users).where(eq(users.id, userId)).limit(1)
  const user = rows[0]
  if (!user) throw createError({ statusCode: 404, message: '找不到這位使用者' })

  const now = Date.now()
  await invalidateOpenResets(user.id, now)

  const code = generateResetCode()
  const { hash, salt } = await hashPassword(code)
  const expiresAt = now + RESET_CODE_TTL_MS
  await db.insert(passwordResets).values({
    id: crypto.randomUUID(),
    userId: user.id,
    codeHash: hash,
    codeSalt: salt,
    ticketHash: null,
    expiresAt,
    verifiedAt: null,
    usedAt: null,
    createdAt: now
  })

  return {
    displayName: user.displayName,
    code,
    expiresAt
  }
}

export async function verifyPasswordReset(emailInput: string, codeInput: string, ip: string) {
  await ensureDb()
  const email = emailInput.trim().toLowerCase()
  const code = normalizeResetCode(codeInput)
  if (!email || !code) {
    throw createError({ statusCode: 400, message: '請輸入電子信箱和重設碼' })
  }
  await assertAuthNotLocked(email, ip)
  if (!isResetCodeFormat(code)) {
    await recordAuthFailure(email, ip)
    throw createError({ statusCode: 400, message: INVALID_CODE_MESSAGE })
  }

  const userRows = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  const user = userRows[0]
  const resetRows = user
    ? await db.select().from(passwordResets).where(and(
      eq(passwordResets.userId, user.id),
      isNull(passwordResets.usedAt)
    )).orderBy(desc(passwordResets.createdAt)).limit(1)
    : []
  const reset = resetRows[0]
  const valid = Boolean(
    user
    && reset
    && reset.expiresAt >= Date.now()
    && await verifyPassword(code, reset.codeHash, reset.codeSalt)
  )
  if (!user || !reset || !valid) {
    await recordAuthFailure(email, ip)
    throw createError({ statusCode: 400, message: INVALID_CODE_MESSAGE })
  }
  await clearEmailAuthFailures(email)

  const ticket = createTicket()
  const now = Date.now()
  await db.update(passwordResets).set({
    ticketHash: await hashTicket(ticket),
    verifiedAt: now,
    expiresAt: now + RESET_CODE_TTL_MS
  }).where(eq(passwordResets.id, reset.id))

  return { ticket }
}

export async function completePasswordReset(ticketInput: string, password: string) {
  await ensureDb()
  const ticket = ticketInput.trim()
  if (!ticket) {
    throw createError({ statusCode: 400, message: INVALID_TICKET_MESSAGE })
  }
  if (password.length < 4) {
    throw createError({ statusCode: 400, message: '密碼至少要 4 個字' })
  }

  const ticketHash = await hashTicket(ticket)
  const rows = await db.select().from(passwordResets).where(eq(passwordResets.ticketHash, ticketHash)).limit(1)
  const reset = rows[0]
  if (!reset || reset.usedAt || !reset.verifiedAt || reset.expiresAt < Date.now()) {
    throw createError({ statusCode: 400, message: INVALID_TICKET_MESSAGE })
  }

  const { hash, salt } = await hashPassword(password)
  const now = Date.now()
  await db.update(users).set({
    passwordHash: hash,
    passwordSalt: salt
  }).where(eq(users.id, reset.userId))
  await db.update(passwordResets).set({ usedAt: now }).where(eq(passwordResets.id, reset.id))
  await db.delete(sessions).where(eq(sessions.userId, reset.userId))

  return { ok: true }
}
