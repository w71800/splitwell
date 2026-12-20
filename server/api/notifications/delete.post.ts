import { deleteNotification } from '../../services/inbox'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ id?: string }>(event)
  return deleteNotification(user.id, body?.id)
})
