import { listDismissedPrompts } from '../../services/prompts'
import { requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listDismissedPrompts(user.id)
})
