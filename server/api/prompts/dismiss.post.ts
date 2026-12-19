import { dismissPrompt } from '../../services/prompts'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ promptId?: string }>(event)
  return dismissPrompt(user.id, body?.promptId)
})
