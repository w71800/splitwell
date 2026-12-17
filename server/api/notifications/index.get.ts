import { listNotifications } from '../../services/inbox'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listNotifications(user.id)
})
