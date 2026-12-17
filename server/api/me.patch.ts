import { updateOwnProfile } from '../services/profile'
import { requireUser } from '../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ displayName?: string, avatar?: string }>(event)
  return updateOwnProfile(user.id, {
    displayName: body?.displayName,
    avatar: body?.avatar
  })
})
