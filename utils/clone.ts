import { toRaw } from 'vue'

// structuredClone 遇到 Vue 的 reactive Proxy 會丟 DataCloneError，所以逐層 toRaw 再複製
export function deepClone<T>(value: T): T {
  const raw = (value && typeof value === 'object') ? toRaw(value) : value
  if (raw instanceof Date) return new Date(raw.getTime()) as T
  if (Array.isArray(raw)) return raw.map(item => deepClone(item)) as T
  if (raw && typeof raw === 'object') {
    return Object.fromEntries(
      Object.entries(raw).map(([key, item]) => [key, deepClone(item)])
    ) as T
  }
  return raw
}
