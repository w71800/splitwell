import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import {
  AUTH_LOCK_MESSAGE,
  EMAIL_FAILURE_LIMIT,
  IP_FAILURE_LIMIT,
  emailLockKey,
  ipLockKey,
  isLocked,
  nextFailureState,
  type AuthLockState
} from '../../utils/authLockPolicy'
import { db, ensureDb } from '../db/client'
import { authLocks } from '../db/schema'

async function readLock(key: string): Promise<AuthLockState | null> {
  const rows = await db.select().from(authLocks).where(eq(authLocks.key, key)).limit(1)
  const row = rows[0]
  if (!row) return null
  return {
    failures: row.failures,
    windowStartedAt: row.windowStartedAt,
    lockedUntil: row.lockedUntil ?? null
  }
}

async function writeLock(key: string, state: AuthLockState) {
  const current = await readLock(key)
  if (current) {
    await db.update(authLocks).set({
      failures: state.failures,
      windowStartedAt: state.windowStartedAt,
      lockedUntil: state.lockedUntil
    }).where(eq(authLocks.key, key))
    return
  }
  await db.insert(authLocks).values({
    key,
    failures: state.failures,
    windowStartedAt: state.windowStartedAt,
    lockedUntil: state.lockedUntil
  })
}

export async function assertAuthNotLocked(email: string, ip: string) {
  await ensureDb()
  const now = Date.now()
  const keys = [emailLockKey(email), ipLockKey(ip)]
  for (const key of keys) {
    const state = await readLock(key)
    if (isLocked(state?.lockedUntil, now)) {
      throw createError({ statusCode: 429, message: AUTH_LOCK_MESSAGE })
    }
  }
}

export async function recordAuthFailure(email: string, ip: string) {
  await ensureDb()
  const now = Date.now()
  const emailKey = emailLockKey(email)
  const ipKey = ipLockKey(ip)
  await writeLock(emailKey, nextFailureState(await readLock(emailKey), now, EMAIL_FAILURE_LIMIT))
  await writeLock(ipKey, nextFailureState(await readLock(ipKey), now, IP_FAILURE_LIMIT))
}

export async function clearEmailAuthFailures(email: string) {
  await ensureDb()
  await db.delete(authLocks).where(eq(authLocks.key, emailLockKey(email)))
}
