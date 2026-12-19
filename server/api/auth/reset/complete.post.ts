import { completePasswordReset } from '../../../services/passwordReset'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ ticket?: string, password?: string }>(event)
  return completePasswordReset(body?.ticket || '', body?.password || '')
})
