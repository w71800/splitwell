import { acceptFriendRequest } from '../../../../services/friends'
import { requireUser } from '../../../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') || ''
  return acceptFriendRequest(user.id, id)
})
