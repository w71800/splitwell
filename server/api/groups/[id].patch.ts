import { updateGroupAvatar } from '../../services/groups'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少群組 id' })
  const body = await readBody<{ avatar?: string }>(event)
  return updateGroupAvatar(user.id, id, body?.avatar || '')
})
