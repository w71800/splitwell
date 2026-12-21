import { brandName, siteUrl } from '@/utils/brand'
import { copyText } from '@/utils/clipboard'

export const INVITE_URL = `${siteUrl}/auth?mode=signup`
export const INVITE_TEXT = `我最近用「${brandName}」記帳分帳，一起吃飯、出去玩都算得清清楚楚。你也來用吧！`

export type InviteResult = 'shared' | 'copied' | 'cancelled'

// 網址只放 url；多數 app 會自己把 url 接在 text 後面或做成預覽卡片
// title 給 iOS 分享面板頂端的預覽用，多數 app 會忽略，郵件會拿來當主旨
export function inviteShareData(): ShareData {
  return { title: brandName, text: INVITE_TEXT, url: INVITE_URL }
}

export function inviteCopyText() {
  return `${INVITE_TEXT}\n${INVITE_URL}`
}

// 必須在點擊事件裡直接呼叫，前面不能先 await 其他請求，否則 iOS 會拒絕開啟分享面板
export async function shareInvite(): Promise<InviteResult> {
  const data = inviteShareData()
  const canShare = typeof navigator.share === 'function'
    && (typeof navigator.canShare !== 'function' || navigator.canShare(data))
  if (canShare) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  await copyText(inviteCopyText())
  return 'copied'
}
