import { createFriendRequest } from '../../../services/friends'
import { requireUser } from '../../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ userId?: string }>(event)
  return createFriendRequest(user.id, body?.userId?.trim() || '')
})
