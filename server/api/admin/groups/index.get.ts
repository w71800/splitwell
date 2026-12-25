import { listAdminGroups } from '../../../services/adminRecords'
import { requireAdmin } from '../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return listAdminGroups()
})
