import { verifyPasswordReset } from '../../../services/passwordReset'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string, code?: string }>(event)
  return verifyPasswordReset(body?.email || '', body?.code || '')
})
