import { listRecords } from '../../services/records'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listRecords(user.id)
})
