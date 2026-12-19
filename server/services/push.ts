import { and, eq } from 'drizzle-orm'
import { createError } from 'h3'
import { db, ensureDb } from '../db/client'
import { pushSubscriptions, sessions } from '../db/schema'
import { readVapidConfig } from './vapidEnv'
import {
  createVapidAuthorization,
  encryptPushPayload,
  PUSH_TTL_SECONDS
} from './webPushCrypto'

const ENDPOINT_MAX = 2048
const KEY_MAX = 256

export type PushPayload = {
  id: string
  type: string
  title: string
  body: string
  recordId: string | null
  friendRequestId: string | null
  url: string
}

function assertEndpoint(endpoint: string) {
  if (!endpoint || endpoint.length > ENDPOINT_MAX) {
    throw createError({ statusCode: 400, message: '推播訂閱資料不完整' })
  }
  let parsed: URL
  try {
    parsed = new URL(endpoint)
  } catch {
    throw createError({ statusCode: 400, message: '推播訂閱資料不完整' })
  }
  if (parsed.protocol !== 'https:') {
    throw createError({ statusCode: 400, message: '推播訂閱資料不完整' })
  }
}

function assertKey(value: string) {
  if (!value || value.length > KEY_MAX) {
    throw createError({ statusCode: 400, message: '推播訂閱資料不完整' })
  }
}

export async function savePushSubscription(userId: string, input: {
  endpoint?: string
  keys?: { p256dh?: string, auth?: string }
  userAgent?: string | null
}) {
  if (!readVapidConfig()) {
    throw createError({ statusCode: 503, message: '尚未設定推播金鑰' })
  }
  const endpoint = input.endpoint?.trim() ?? ''
  const p256dh = input.keys?.p256dh?.trim() ?? ''
  const auth = input.keys?.auth?.trim() ?? ''
  assertEndpoint(endpoint)
  assertKey(p256dh)
  assertKey(auth)

  await ensureDb()
  const now = Date.now()
  const existing = await db.select({ id: pushSubscriptions.id })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, endpoint))
    .limit(1)

  if (existing[0]) {
    await db.update(pushSubscriptions).set({
      userId,
      p256dh,
      auth,
      userAgent: input.userAgent ?? null,
      updatedAt: now
    }).where(eq(pushSubscriptions.endpoint, endpoint))
    return { ok: true }
  }

  await db.insert(pushSubscriptions).values({
    id: crypto.randomUUID(),
    userId,
    endpoint,
    p256dh,
    auth,
    userAgent: input.userAgent ?? null,
    createdAt: now,
    updatedAt: now
  })
  return { ok: true }
}

export async function deletePushSubscription(userId: string, endpoint: string | undefined) {
  const value = endpoint?.trim() ?? ''
  if (!value) throw createError({ statusCode: 400, message: '請指定要取消的推播訂閱' })
  await ensureDb()
  await db.delete(pushSubscriptions).where(and(
    eq(pushSubscriptions.userId, userId),
    eq(pushSubscriptions.endpoint, value)
  ))
  return { ok: true }
}

async function sendOne(subscription: typeof pushSubscriptions.$inferSelect, payload: PushPayload) {
  const vapid = readVapidConfig()
  if (!vapid) return

  const audience = new URL(subscription.endpoint).origin
  const authorization = await createVapidAuthorization({
    audience,
    subject: vapid.subject,
    publicKey: vapid.publicKey,
    privateKey: vapid.privateKey
  })
  const body = await encryptPushPayload({
    payload: JSON.stringify(payload),
    p256dh: subscription.p256dh,
    auth: subscription.auth
  })

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(subscription.endpoint, {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(PUSH_TTL_SECONDS),
        Urgency: 'normal'
      },
      body,
      signal: controller.signal
    })
    if (response.status === 404 || response.status === 410) {
      await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, subscription.id))
      return
    }
    if (!response.ok) {
      console.error('Web Push 傳送失敗', response.status, subscription.id)
    }
  } catch (error) {
    console.error('Web Push 傳送失敗', error)
  } finally {
    clearTimeout(timer)
  }
}

export async function sendPushForNotification(userId: string, payload: PushPayload) {
  try {
    if (!readVapidConfig()) {
      console.error('尚未設定 VAPID，略過推播')
      return
    }
    await ensureDb()
    if (!await recipientHasUnexpiredSession(userId)) return

    const subscriptions = await db.select().from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, userId))
    await Promise.allSettled(subscriptions.map(subscription => sendOne(subscription, payload)))
  } catch (error) {
    console.error('Web Push 處理失敗', error)
  }
}

async function recipientHasUnexpiredSession(userId: string) {
  const rows = await db.select({ expiresAt: sessions.expiresAt }).from(sessions)
    .where(eq(sessions.userId, userId))
  const now = Date.now()
  return rows.some(row => row.expiresAt >= now)
}
