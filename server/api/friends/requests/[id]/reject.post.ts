import { rejectFriendRequest } from '../../../../services/friends'
import { requireUser } from '../../../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') || ''
  return rejectFriendRequest(user.id, id)
})
