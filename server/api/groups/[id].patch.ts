import { updateGroup } from '../../services/groups'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少群組 id' })
  const body = await readBody<{
    name?: string
    avatar?: string
    cover?: string
    coverX?: number
    coverY?: number
  }>(event)
  return updateGroup(user.id, id, {
    name: body?.name,
    avatar: body?.avatar,
    cover: body?.cover,
    coverX: body?.coverX,
    coverY: body?.coverY
  })
})
