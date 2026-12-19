import type { H3Event } from 'h3'
import { getHeader } from 'h3'

export function clientIp(event: H3Event) {
  const cloudflareIp = getHeader(event, 'cf-connecting-ip')?.trim()
  if (cloudflareIp) return cloudflareIp
  const forwarded = getHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  return 'unknown'
}
