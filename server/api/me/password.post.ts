import { changeOwnPassword } from '../../services/passwordChange'
import { clearSessionCookies, requireUser } from '../../services/session'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ currentPassword?: string, newPassword?: string }>(event)
  const result = await changeOwnPassword(user.id, body?.currentPassword || '', body?.newPassword || '')
  clearSessionCookies(event)
  return result
})
