<template lang="pug">
.page
  section.panel
    h1 載入過渡動畫沙盒
    p.hint 使用正式的 Loading 元件：短於 180ms 的工作不會出現畫面，結束時淡出 160ms。

    .preview
      BrandMark.spinner(mode="loading")
      p.caption 載入中

    .field
      label(for="duration") 模擬工作時間：{{ duration }} ms
      input#duration(v-model.number="duration" type="range" min="0" max="5000" step="50")
      .presets
        button(v-for="ms in presets" :key="ms" type="button" @click="duration = ms") {{ ms }}

    .actions
      button.primary(type="button" :disabled="active" @click="simulate") 播放一次
      button(type="button" :disabled="active" @click="hold") 持續顯示（Esc 關閉）

    label.toggle
      input(v-model="dark" type="checkbox")
      | 深色主題

Loading(:active="active")
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

definePageMeta({ layout: false })

const presets = [100, 300, 800, 2000]
const duration = ref(1200)
const active = ref(false)
const dark = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function simulate() {
  active.value = true
  timer = setTimeout(() => { active.value = false }, duration.value)
}

function hold() {
  active.value = true
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  clearTimeout(timer)
  active.value = false
}

watch(dark, value => {
  if (value) document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
})

onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('keydown', onKey)
  delete document.documentElement.dataset.theme
})
</script>

<style scoped lang="sass">
.page
  min-height: 100vh
  padding: 32px 16px
  background: var(--sw-page)

.panel
  width: min(100%, 420px)
  margin: 0 auto
  display: flex
  flex-direction: column
  gap: 20px

h1
  color: var(--sw-body)
  font-size: 1.3rem
  font-weight: $font_weight_bold

.hint
  color: var(--sw-muted)
  font-size: 0.85rem
  line-height: 1.6

.preview
  display: flex
  flex-direction: column
  align-items: center
  padding: 32px 0
  border: 1px dashed var(--sw-muted)
  border-radius: 20px

.spinner
  width: 104px
  height: 104px

.caption
  margin: 18px 0 0
  color: var(--sw-muted)
  font-size: 0.9rem
  font-weight: $font_weight_medium
  letter-spacing: 0.14em

.field
  display: flex
  flex-direction: column
  gap: 8px
  color: var(--sw-body)
  font-size: 0.9rem

.presets, .actions
  display: flex
  flex-wrap: wrap
  gap: 8px

button
  padding: 8px 14px
  border: 1px solid var(--sw-muted)
  border-radius: 999px
  background: transparent
  color: var(--sw-body)
  font-size: 0.85rem
  cursor: pointer
  &:disabled
    opacity: 0.4
    cursor: default
  &.primary
    border-color: var(--sw-action)
    background: var(--sw-action)
    color: #fff

.toggle
  display: flex
  align-items: center
  gap: 8px
  color: var(--sw-body)
  font-size: 0.9rem
</style>
