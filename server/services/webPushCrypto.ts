const encoder = new TextEncoder()

export const VAPID_SUBJECT = 'mailto:w71800@gmail.com'
export const PUSH_TTL_SECONDS = 30 * 24 * 60 * 60
export const PUSH_RECORD_SIZE = 4096

export function bytesToBase64Url(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

export function base64UrlToBytes(value: string) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function concatBytes(...parts: Uint8Array[]) {
  const output = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let offset = 0
  for (const part of parts) {
    output.set(part, offset)
    offset += part.length
  }
  return output
}

async function hmacSha256(keyBytes: Uint8Array, data: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, data))
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number) {
  const prk = await hmacSha256(salt, ikm)
  const output = new Uint8Array(length)
  let previous = new Uint8Array()
  let offset = 0
  for (let counter = 1; offset < length; counter++) {
    previous = await hmacSha256(prk, concatBytes(previous, info, Uint8Array.of(counter)))
    output.set(previous.subarray(0, Math.min(previous.length, length - offset)), offset)
    offset += previous.length
  }
  return output
}

function publicKeyJwk(publicKey: Uint8Array) {
  if (publicKey.length !== 65 || publicKey[0] !== 4) {
    throw new Error('推播公鑰格式不正確')
  }
  return {
    kty: 'EC',
    crv: 'P-256',
    x: bytesToBase64Url(publicKey.subarray(1, 33)),
    y: bytesToBase64Url(publicKey.subarray(33, 65)),
    ext: true
  }
}

export async function createVapidAuthorization(input: {
  audience: string
  subject: string
  publicKey: string
  privateKey: string
  now?: number
}) {
  const publicBytes = base64UrlToBytes(input.publicKey)
  const privateBytes = base64UrlToBytes(input.privateKey)
  if (privateBytes.length !== 32) throw new Error('VAPID 私鑰格式不正確')

  const key = await crypto.subtle.importKey(
    'jwk',
    { ...publicKeyJwk(publicBytes), d: bytesToBase64Url(privateBytes) },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  )

  const issuedAt = Math.floor((input.now ?? Date.now()) / 1000)
  const header = bytesToBase64Url(encoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const payload = bytesToBase64Url(encoder.encode(JSON.stringify({
    aud: input.audience,
    exp: issuedAt + 12 * 60 * 60,
    sub: input.subject
  })))
  const signingInput = `${header}.${payload}`
  const signature = new Uint8Array(await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    encoder.encode(signingInput)
  ))
  return `vapid t=${signingInput}.${bytesToBase64Url(signature)}, k=${input.publicKey}`
}

export async function encryptPushPayload(input: {
  payload: string
  p256dh: string
  auth: string
  salt?: Uint8Array
  localKeys?: CryptoKeyPair
}) {
  const userPublic = base64UrlToBytes(input.p256dh)
  const authSecret = base64UrlToBytes(input.auth)
  const salt = input.salt ?? crypto.getRandomValues(new Uint8Array(16))
  const localKeys = input.localKeys ?? await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  )
  const localPublic = new Uint8Array(await crypto.subtle.exportKey('raw', localKeys.publicKey))
  const userKey = await crypto.subtle.importKey(
    'raw',
    userPublic,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  )
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: userKey },
    localKeys.privateKey,
    256
  ))

  const ikm = await hkdf(
    authSecret,
    sharedSecret,
    concatBytes(encoder.encode('WebPush: info\0'), userPublic, localPublic),
    32
  )
  const contentKey = await hkdf(salt, ikm, encoder.encode('Content-Encoding: aes128gcm\0'), 16)
  const nonce = await hkdf(salt, ikm, encoder.encode('Content-Encoding: nonce\0'), 12)
  const aesKey = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt'])
  const plaintext = concatBytes(encoder.encode(input.payload), Uint8Array.of(2))
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce },
    aesKey,
    plaintext
  ))

  const header = new Uint8Array(16 + 4 + 1 + localPublic.length)
  header.set(salt, 0)
  new DataView(header.buffer).setUint32(16, PUSH_RECORD_SIZE)
  header[20] = localPublic.length
  header.set(localPublic, 21)
  return concatBytes(header, ciphertext)
}

export async function generateVapidKeys() {
  const keys = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  )
  const publicKey = new Uint8Array(await crypto.subtle.exportKey('raw', keys.publicKey))
  const jwk = await crypto.subtle.exportKey('jwk', keys.privateKey)
  if (!jwk.d) throw new Error('無法匯出 VAPID 私鑰')
  return {
    publicKey: bytesToBase64Url(publicKey),
    privateKey: jwk.d
  }
}
