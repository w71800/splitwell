import { describe, expect, it } from 'vitest'
import {
  errorPageCopy,
  notFoundCopy,
  routeParamId,
  shouldShowLoadError,
  shouldShowMissing
} from '@/utils/notFound'

describe('notFound helpers', () => {
  it('四種 404 情境都有對應返回路徑，且文案不含原始 ID', () => {
    expect(notFoundCopy.record.to).toBe('/records')
    expect(notFoundCopy.friend.to).toBe('/friends')
    expect(notFoundCopy.group.to).toBe('/groups')
    expect(notFoundCopy.page.to).toBe('/records')

    for (const copy of Object.values(notFoundCopy)) {
      expect(copy.title).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/i)
      expect(copy.description).not.toContain('ID')
    }
  })

  it('資料尚未就緒或仍在載入時，不把缺資料當成找不到', () => {
    expect(shouldShowMissing({ dataStatus: 'idle', loading: false, found: false })).toBe(false)
    expect(shouldShowMissing({ dataStatus: 'loading', loading: true, found: false })).toBe(false)
    expect(shouldShowMissing({ dataStatus: 'ready', loading: true, found: false })).toBe(false)
    expect(shouldShowMissing({ dataStatus: 'error', loading: false, found: false })).toBe(false)
    expect(shouldShowMissing({ dataStatus: 'ready', loading: false, found: true })).toBe(false)
    expect(shouldShowMissing({ dataStatus: 'ready', loading: false, found: false })).toBe(true)
  })

  it('載入失敗只顯示錯誤狀態', () => {
    expect(shouldShowLoadError('error')).toBe(true)
    expect(shouldShowLoadError('ready')).toBe(false)
    expect(shouldShowLoadError('loading')).toBe(false)
  })

  it('路由參數可正規化成單一字串', () => {
    expect(routeParamId('abc')).toBe('abc')
    expect(routeParamId(['abc', 'def'])).toBe('abc')
    expect(routeParamId(undefined)).toBe('')
  })

  it('非 404 錯誤碼有獨立文案', () => {
    expect(errorPageCopy(404).title).toBe(notFoundCopy.page.title)
    expect(errorPageCopy(500).code).toBe('500')
    expect(errorPageCopy(500).title).toBe('無法顯示這個頁面')
  })
})
