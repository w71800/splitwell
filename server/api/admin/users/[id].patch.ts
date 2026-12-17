import { updateUserProfile } from '../../../services/admin'
import { requireAdmin } from '../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少使用者 id' })
  const body = await readBody<{ email?: string, displayName?: string }>(event)
  return updateUserProfile(id, {
    email: body?.email || '',
    displayName: body?.displayName || ''
  })
})
