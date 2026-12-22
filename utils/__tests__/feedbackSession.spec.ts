import { afterEach, expect, it, vi } from 'vitest'
import { fetchRecords, fetchUserData, unsubscribePush } from '@/utils/api'
import { activeDialog, askUser, finishDialog } from '@/utils/feedback'
import { AUTH_RETURN_KEY } from '@/utils/notificationNav'

const clearToken = vi.hoisted(() => vi.fn())
vi.mock('@/composables/auth', () => ({ default: () => ({ clearToken }) }))

afterEach(() => {
  finishDialog()
  sessionStorage.removeItem(AUTH_RETURN_KEY)
  vi.unstubAllGlobals()
  clearToken.mockReset()
})

it('合併並行登入過期，取消舊操作並保留安全返回路徑', async () => {
  const currentRoute = { value: { path: '/records/abc', fullPath: '/records/abc' } }
  const replace = vi.fn(async (path: string) => { currentRoute.value = { path, fullPath: path } })
  vi.stubGlobal('useRouter', () => ({ currentRoute, replace }))
  vi.stubGlobal('fetch', async () => new Response('{}', { status: 401 }))
  clearToken.mockImplementation(async () => {
    await unsubscribePush('test').catch(() => {})
  })
  const old = askUser({ title: '刪除？', message: '不可復原', action: '刪除', icon: 'trash', tone: 'danger' })
  const results = await Promise.allSettled([fetchRecords(), fetchUserData()])
  expect(results.every(result => result.status === 'rejected')).toBe(true)
  await expect(old).resolves.toBe(false)
  expect(clearToken).toHaveBeenCalledTimes(1)
  expect(replace).toHaveBeenCalledTimes(1)
  expect(replace).toHaveBeenCalledWith('/auth')
  expect(sessionStorage.getItem(AUTH_RETURN_KEY)).toBe('/records/abc')
  expect(activeDialog.value?.title).toBe('登入已過期')
})
