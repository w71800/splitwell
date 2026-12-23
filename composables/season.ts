import { computed, onBeforeUnmount, ref, watch } from 'vue'

export type ThemeChoice = 'auto' | 'classic' | 'christmas'
export function isChristmas(choice: ThemeChoice, date: Date) {
  return choice === 'christmas' || (choice === 'auto' && date.getMonth() === 11 && date.getDate() <= 26)
}

const date = ref(new Date())
export const themeChoice = ref<ThemeChoice>('auto')
export const snowEnabled = ref(true)
export const christmas = computed(() => isChristmas(themeChoice.value, date.value))
export const celebration = ref(0)
export function celebrateSettlement() {
  if (christmas.value) celebration.value++
}

export function useSeasonSettings() {
  const key = 'splitwell.appearance'
  const root = document.documentElement
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    if (['classic', 'christmas', 'auto'].includes(saved.theme)) themeChoice.value = saved.theme
    snowEnabled.value = saved.snow !== false
  } catch { /* 儲存空間不可用時沿用預設值 */ }

  watch([themeChoice, snowEnabled], ([theme, snow]) => {
    try { localStorage.setItem(key, JSON.stringify({ theme, snow })) } catch { /* 僅本次生效 */ }
  })
  watch(christmas, active => {
    if (active) root.dataset.season = 'christmas'
    else delete root.dataset.season
  }, { immediate: true, flush: 'sync' })

  let timer: ReturnType<typeof setTimeout>
  function refresh() {
    clearTimeout(timer)
    const now = new Date()
    date.value = now
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    timer = setTimeout(refresh, midnight.getTime() - now.getTime())
  }
  refresh()
  document.addEventListener('visibilitychange', refresh)
  onBeforeUnmount(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
    delete root.dataset.season
  })
}
