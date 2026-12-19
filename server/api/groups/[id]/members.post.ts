import { addGroupMembers } from '../../../services/groups'
import { requireUser } from '../../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少群組 id' })
  const body = await readBody<{ memberIds?: string[] }>(event)
  return addGroupMembers(user.id, id, body?.memberIds ?? [])
})
