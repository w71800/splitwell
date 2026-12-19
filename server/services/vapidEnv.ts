import { VAPID_SUBJECT } from './webPushCrypto'

function readEnv(name: string) {
  const cloudflare = (globalThis as { __env__?: Record<string, unknown> }).__env__
  const fromBinding = cloudflare?.[name]
  if (typeof fromBinding === 'string' && fromBinding) return fromBinding
  const fromProcess = process.env[name]
  return typeof fromProcess === 'string' ? fromProcess : ''
}

export function readVapidConfig() {
  const publicKey = readEnv('VAPID_PUBLIC_KEY').trim()
  const privateKey = readEnv('VAPID_PRIVATE_KEY').trim()
  const subject = readEnv('VAPID_SUBJECT').trim() || VAPID_SUBJECT
  if (!publicKey || !privateKey || !subject) return null
  return { publicKey, privateKey, subject }
}
