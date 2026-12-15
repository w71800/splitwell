import { updateRecord, type RecordInput } from '../../services/records'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少帳目 id' })
  const body = await readBody<RecordInput>(event)
  await updateRecord(user.id, id, body)
  return { id }
})
