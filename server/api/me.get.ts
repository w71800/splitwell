import { getProfile } from '../services/profile'
import { requireUser } from '../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return getProfile(user.id)
})
