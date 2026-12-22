import { shallowRef } from 'vue'
import type { UiIconName } from '@/components/UiIcon.vue'

interface DialogOptions {
  title: string
  message: string
  action: string
  icon: UiIconName
  tone: 'normal' | 'warning' | 'danger'
}

export const loginHint = shallowRef(false)
export const activeDialog = shallowRef<(DialogOptions & { single: boolean }) | null>(null)
let resolveDialog: ((accepted: boolean) => void) | undefined

// 單一視窗，重複觸發時不能讓第二個操作跟著確認。
export function askUser(options: DialogOptions, single = false): Promise<boolean> {
  if (activeDialog.value) return Promise.resolve(false)
  return new Promise<boolean>(resolve => {
    resolveDialog = resolve
    activeDialog.value = { ...options, single }
  })
}

export function finishDialog(accepted = false) {
  const resolve = resolveDialog
  resolveDialog = undefined
  activeDialog.value = null
  resolve?.(accepted)
}

export function showNotice(options: DialogOptions) {
  return askUser(options, true)
}
