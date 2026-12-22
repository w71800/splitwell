import { inject, type Ref } from 'vue'

// 預設不為動畫延長工作時間。載入元件自行延後顯示。
export async function runWithLoading<T>(
  isLoading: Ref<boolean>,
  task: () => Promise<T>,
  minMs = 0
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
