import { deletePushSubscription } from '../../services/push'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ endpoint?: string }>(event)
  return deletePushSubscription(user.id, body?.endpoint)
})
