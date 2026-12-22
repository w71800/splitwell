import { inject, type InjectionKey, type Ref } from 'vue'

export const toastDuration = { success: 2000, info: 2500, warning: 3500, error: 4000 } as const
type ToastStatus = keyof typeof toastDuration
export interface ToastMessage {
  status: ToastStatus
  text: string
}
export const toastKey: InjectionKey<Ref<ToastMessage | null>> = Symbol('toast')

const defaults = {
  success: '已完成',
  info: '有新的訊息',
  warning: '請確認輸入內容',
  error: '操作失敗，請稍後再試'
}

export function useToast() {
  const toast = inject(toastKey)!
  return (status: ToastStatus, message?: string) => {
    // 同文案也更新物件以重設計時，畫面依狀態與文字辨識是否重播。
    toast.value = { status, text: message?.trim() || defaults[status] }
  }
}
