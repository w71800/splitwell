import { createError } from 'h3'
import { readVapidConfig } from '../../services/vapidEnv'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const vapid = readVapidConfig()
  if (!vapid) throw createError({ statusCode: 503, message: '尚未設定推播金鑰' })
  return { publicKey: vapid.publicKey }
})
