const ITERATIONS = 100_000

function toHex(bytes: Uint8Array) {
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

export async function hashPassword(password: string, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256
  )
  return { hash: toHex(new Uint8Array(bits)), salt: toHex(salt) }
}

export async function verifyPassword(password: string, hash: string, salt: string) {
  const next = await hashPassword(password, fromHex(salt))
  if (next.hash.length !== hash.length) return false
  let diff = 0
  for (let i = 0; i < hash.length; i++) diff |= next.hash.charCodeAt(i) ^ hash.charCodeAt(i)
  return diff === 0
}
