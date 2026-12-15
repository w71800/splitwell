import { createGroup, type CreateGroupInput } from '../../services/groups'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<CreateGroupInput>(event)
  return createGroup(user.id, body)
})
