import { describe, expect, it } from 'vitest'
import { isSafeReturnPath, notificationHref } from '@/utils/notificationNav'

describe('notification navigation', () => {
  it('routes record notices to the record page', () => {
    expect(notificationHref({ type: 'record', recordId: 'abc-1' })).toBe('/records/abc-1')
  })

  it('falls back when a record notice has no record id', () => {
    expect(notificationHref({ type: 'record', recordId: null })).toBe('/notifications')
  })

  it('routes friend notices to the friends page', () => {
    expect(notificationHref({ type: 'friend_request', recordId: null })).toBe('/friends')
    expect(notificationHref({ type: 'friend_accepted', recordId: null })).toBe('/friends')
  })

  it('accepts only in-app return paths', () => {
    expect(isSafeReturnPath('/records/abc-1')).toBe(true)
    expect(isSafeReturnPath('/friends')).toBe(true)
    expect(isSafeReturnPath('/notifications')).toBe(true)
    expect(isSafeReturnPath('https://evil.example/records/1')).toBe(false)
    expect(isSafeReturnPath('//evil.example')).toBe(false)
    expect(isSafeReturnPath('/settings')).toBe(false)
    expect(isSafeReturnPath('/records/../settings')).toBe(false)
  })
})
