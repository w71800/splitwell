import { markNotificationsRead } from '../../services/inbox'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ id?: string, all?: boolean }>(event)
  return markNotificationsRead(user.id, { id: body?.id, all: body?.all })
})
