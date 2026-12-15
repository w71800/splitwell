import { createRecord, type RecordInput } from '../../services/records'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<RecordInput>(event)
  const id = await createRecord(user.id, body)
  return { id }
})
