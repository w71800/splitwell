import { listAdminRecords } from '../../../services/adminRecords'
import { requireAdmin } from '../../../services/session'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  return listAdminRecords({
    userId: firstQueryValue(query.userId),
    groupId: firstQueryValue(query.groupId),
    type: firstQueryValue(query.type),
    q: firstQueryValue(query.q),
    from: firstQueryValue(query.from),
    to: firstQueryValue(query.to),
    page: firstQueryValue(query.page),
    pageSize: firstQueryValue(query.pageSize)
  })
})

function firstQueryValue(value: unknown) {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : undefined
  return typeof value === 'string' ? value : undefined
}
