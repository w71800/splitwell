import { updateUserRole } from '../../../../services/admin'
import { requireAdmin } from '../../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少使用者 id' })
  const body = await readBody<{ role?: string }>(event)
  return updateUserRole(id, body?.role || '')
})
