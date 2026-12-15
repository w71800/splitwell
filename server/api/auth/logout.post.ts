import { getCookie } from 'h3'
import { clearSessionCookies, deleteSession } from '../../services/session'

export default defineEventHandler(async (event) => {
  await deleteSession(getCookie(event, 'session'))
  clearSessionCookies(event)
  return { ok: true }
})
