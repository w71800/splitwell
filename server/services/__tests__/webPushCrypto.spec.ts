import { describe, expect, it } from 'vitest'
import {
  base64UrlToBytes,
  bytesToBase64Url,
  createVapidAuthorization,
  encryptPushPayload,
  generateVapidKeys,
  PUSH_TTL_SECONDS,
  VAPID_SUBJECT
} from '../webPushCrypto'

describe('web push crypto', () => {
  it('keeps the decided VAPID subject and 30-day TTL', () => {
    expect(VAPID_SUBJECT).toBe('mailto:w71800@gmail.com')
    expect(PUSH_TTL_SECONDS).toBe(30 * 24 * 60 * 60)
  })

  it('round-trips base64url', () => {
    const bytes = new Uint8Array([1, 2, 250, 255])
    expect(base64UrlToBytes(bytesToBase64Url(bytes))).toEqual(bytes)
  })

  it('signs a VAPID JWT for a push audience', async () => {
    const keys = await generateVapidKeys()
    const header = await createVapidAuthorization({
      audience: 'https://fcm.googleapis.com',
      subject: VAPID_SUBJECT,
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
      now: 1_700_000_000_000
    })
    expect(header.startsWith('vapid t=')).toBe(true)
    expect(header).toContain(`, k=${keys.publicKey}`)
    const token = header.slice('vapid t='.length).split(',')[0]
    expect(token.split('.')).toHaveLength(3)

    const publicBytes = base64UrlToBytes(keys.publicKey)
    const key = await crypto.subtle.importKey(
      'raw',
      publicBytes,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    )
    const [jwtHeader, jwtPayload, jwtSignature] = token.split('.')
    const valid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      base64UrlToBytes(jwtSignature),
      new TextEncoder().encode(`${jwtHeader}.${jwtPayload}`)
    )
    expect(valid).toBe(true)
  })

  it('encrypts a payload into an aes128gcm record', async () => {
    const userKeys = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits']
    )
    const p256dh = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey('raw', userKeys.publicKey)))
    const auth = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16)))
    const record = await encryptPushPayload({
      payload: JSON.stringify({ title: '測試' }),
      p256dh,
      auth
    })
    expect(record.byteLength).toBeGreaterThan(86)
    expect(record[20]).toBe(65)
  })
})
