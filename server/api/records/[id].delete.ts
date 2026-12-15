import { sendNoContent } from 'h3'
import { deleteRecord } from '../../services/records'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少帳目 id' })
  await deleteRecord(user.id, id)
  return sendNoContent(event)
})