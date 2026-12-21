import { inject, type Ref } from 'vue'

// 約動畫跳完半圈，太短會一閃而過
export const MIN_LOADING_MS = 600

// 等載入畫面關掉才結束，之後顯示的通知或畫面不會被蓋住
export async function runWithLoading<T>(
  isLoading: Ref<boolean>,
  task: () => Promise<T>,
  minMs = MIN_LOADING_MS
): Promise<T> {
  isLoading.value = true
  const started = Date.now()
  try {
    return await task()
  } finally {
    const rest = minMs - (Date.now() - started)
    if (rest > 0) await new Promise(resolve => setTimeout(resolve, rest))
    isLoading.value = false
  }
}

export default function useLoading() {
  const isLoading = inject('isLoading') as Ref<boolean>
  return <T>(task: () => Promise<T>, minMs?: number) => runWithLoading(isLoading, task, minMs)
}
