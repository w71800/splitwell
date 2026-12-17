import { listFriendRequests } from '../../../services/friends'
import { requireUser } from '../../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listFriendRequests(user.id)
})
