import { listUsers } from '../../../services/admin'
import { requireAdmin } from '../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return listUsers()
})
