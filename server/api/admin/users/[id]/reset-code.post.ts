import { issuePasswordReset } from '../../../../services/passwordReset'
import { requireAdmin } from '../../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少使用者 id' })
  return issuePasswordReset(id)
})
