import type { UiIconName } from '@/components/UiIcon.vue'

export type NotFoundKind = 'record' | 'friend' | 'group' | 'page'
export type AppDataStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface NotFoundCopy {
  title: string
  description: string
  action: string
  to: string
  icon: UiIconName
}

export const notFoundCopy: Record<NotFoundKind, NotFoundCopy> = {
  record: {
    title: '找不到這筆帳目',
    description: '這筆帳目可能已經刪除，或這個連結已經失效。',
    action: '返回帳目總表',
    to: '/records',
    icon: 'receipt'
  },
  friend: {
    title: '找不到這位好友',
    description: '好友名單裡沒有這個人，或這個連結已經失效。',
    action: '返回好友列表',
    to: '/friends',
    icon: 'members'
  },
  group: {
    title: '找不到這個群組',
    description: '你可能已不在這個群組，或這個連結已經失效。',
    action: '返回群組列表',
    to: '/groups',
    icon: 'group'
  },
  page: {
    title: '找不到這個頁面',
    description: '這個網址不存在，請回到帳目總表繼續使用。',
    action: '返回帳目總表',
    to: '/records',
    icon: 'search'
  }
}

export const loadErrorCopy = {
  title: '資料載入失敗',
  description: '目前無法取得帳目與好友資料，請稍後再試。',
  action: '重新載入',
  icon: 'alert-circle' as UiIconName
}

export function routeParamId(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function shouldShowMissing(options: {
  dataStatus: AppDataStatus
  loading: boolean
  found: boolean
}): boolean {
  return options.dataStatus === 'ready' && !options.loading && !options.found
}

export function shouldShowLoadError(dataStatus: AppDataStatus): boolean {
  return dataStatus === 'error'
}

export function errorPageCopy(statusCode: number | undefined) {
  if (!statusCode || statusCode === 404) {
    return {
      code: '404',
      ...notFoundCopy.page
    }
  }

  return {
    code: String(statusCode),
    title: '無法顯示這個頁面',
    description: '系統暫時出了狀況，請稍後再試，或先回到帳目總表。',
    action: '返回帳目總表',
    to: '/records',
    icon: 'alert-circle' as UiIconName
  }
}
