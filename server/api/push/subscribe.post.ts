import { getHeader } from 'h3'
import { savePushSubscription } from '../../services/push'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{
    endpoint?: string
    keys?: { p256dh?: string, auth?: string }
  }>(event)
  return savePushSubscription(user.id, {
    endpoint: body?.endpoint,
    keys: body?.keys,
    userAgent: getHeader(event, 'user-agent') ?? null
  })
})
