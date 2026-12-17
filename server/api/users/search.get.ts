import { searchUsers } from '../../services/friends'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q : ''
  return searchUsers(user.id, q)
})
