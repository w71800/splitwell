<template lang="pug">
main.toast-demo
  .panel
    header
      .brand
        BrandMark.mark(mode="nav")
        | 分得好
      label.theme
        input(type="checkbox" v-model="dark")
        | 深色主題
    h1 Toast 輕提示
    p.hint 點選一種狀態預覽，向上滑動提示即可提前關閉。
    section.examples(aria-label="四種狀態")
      button.example(
        v-for="sample in samples" :key="sample.status" type="button"
        :class="sample.status" @click="preview(sample)"
      )
        .icon
          UiIcon(:name="sample.icon")
        .copy
          strong {{ sample.label }}
          span {{ sample.text }}
        small {{ toastDuration[sample.status] / 1000 }} 秒
    label.custom(for="toast-copy") 自訂訊息
    input#toast-copy(v-model="message" type="text" placeholder="輸入文字後點選上方狀態，留空使用範例")
    .actions
      button(type="button" @click="sequence(true)") 重複同一則
      button(type="button" @click="sequence(false)") 連續切換四種
    p.hint {{ hint }}
    p.position 手機頂部置中 · 桌面右上角
</template>

<script setup lang="ts">
import { inject, onBeforeUnmount, ref, watch } from 'vue'
import { toastDuration, toastKey, useToast } from '@/utils/composable'

definePageMeta({ layout: false })

const samples = [
  { status: 'success', label: '成功', icon: 'check', text: '已儲存帳目' },
  { status: 'info', label: '資訊', icon: 'info', text: '已切換至旅行帳本' },
  { status: 'warning', label: '提醒', icon: 'alert-triangle', text: '分帳金額尚未分配完畢' },
  { status: 'error', label: '錯誤', icon: 'alert-circle', text: '儲存失敗，請稍後再試' }
] as const

const showToast = useToast()
const active = inject(toastKey)!
const message = ref('')
const hint = ref('重複訊息會延長顯示時間，新訊息會取代上一則。')
const root = document.documentElement
const originalTheme = root.dataset.theme
const dark = ref(originalTheme === 'dark')
watch(dark, value => { root.dataset.theme = value ? 'dark' : 'light' })

let timer: ReturnType<typeof setTimeout> | undefined
function preview(sample: typeof samples[number]) {
  clearTimeout(timer)
  hint.value = '重複點選相同狀態，可觀察停留時間是否重新計算。'
  showToast(sample.status, message.value.trim() || sample.text)
}

function sequence(repeat: boolean) {
  clearTimeout(timer)
  const steps = repeat ? [samples[0], samples[0], samples[0]] : samples
  const custom = message.value.trim()
  function play(index: number) {
    const sample = steps[index]
    showToast(sample.status, custom || sample.text)
    hint.value = repeat
      ? `成功提示已觸發 ${index + 1} 次，最後一次觸發後 2 秒消失。`
      : `第 ${index + 1} / 4 則 · ${sample.label}，畫面只保留最新一則。`
    if (index + 1 < steps.length) timer = setTimeout(() => play(index + 1), 1000)
  }
  play(0)
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  active.value = null
  if (originalTheme === undefined) delete root.dataset.theme
  else root.dataset.theme = originalTheme
})
</script>

<style scoped lang="sass">
.toast-demo
  background: var(--sw-page)
  color: var(--sw-body)
  min-height: 100vh
  padding: calc(32px + env(safe-area-inset-top, 0px)) 16px 48px
.panel
  max-width: 500px
  margin: auto
header, .brand, .theme, .example, .actions
  display: flex
  align-items: center
  gap: 10px
header
  justify-content: space-between
.brand
  font-weight: 700
  font-size: 18px
.mark
  width: 36px
  height: 36px
.theme
  font-size: 14px
  min-height: 44px
  cursor: pointer
  accent-color: var(--sw-action)
h1
  font-size: 26px
  margin: 24px 0 8px
.hint, .position, small, .copy span
  color: var(--sw-muted)
  font-size: 14px
  line-height: 1.55
.hint
  margin: 10px 0
.examples
  margin: 20px 0
  padding: 0 16px
  border-radius: 20px
  background: var(--sw-panel)
  border: 1px solid var(--sw-line)
button, #toast-copy
  font: inherit
  color: inherit
  background: transparent
  border: none
  min-height: 48px
  width: 100%
button
  cursor: pointer
button:focus-visible, #toast-copy:focus-visible
  outline: 2px solid var(--sw-focus)
  outline-offset: 2px
.example
  padding: 15px 0
  text-align: left
  & + &
    border-top: 1px solid var(--sw-line)
  &:hover strong
    text-decoration: underline
  small
    margin-left: auto
    white-space: nowrap
    font-variant-numeric: tabular-nums
.copy
  display: grid
  gap: 3px
.icon
  width: 38px
  height: 38px
  flex: none
  padding: 8px
  border-radius: 50%
  color: var(--sw-link)
  background: var(--sw-selected)
.success .icon
  color: var(--sw-success)
  background: var(--sw-success-bg)
.warning .icon
  color: var(--sw-attention)
  background: var(--sw-attention-bg)
.error .icon
  color: var(--sw-error)
  background: var(--sw-error-bg)
.custom
  font-weight: 600
#toast-copy
  margin: 8px 0 16px
  border: 1px solid var(--sw-outline)
  background: var(--sw-panel)
  border-radius: 12px
  padding: 0 12px
  &::placeholder
    color: var(--sw-muted)
    font-size: 14px
.actions button
  font-size: 15px
  font-weight: 600
  background: var(--sw-selected)
  border-radius: 14px
  &:last-child
    color: var(--sw-on-action)
    background: var(--sw-action)
.position
  margin: 24px 0 0
  text-align: center
  font-size: 13px
</style>
