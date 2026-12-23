<template lang="pug">
Transition(name="loading")
  #loading(v-if="visible" role="status" aria-live="polite")
    SeasonSnow
    BrandMark.spinner(mode="loading")
    p.caption 載入中
</template>

<script setup lang="ts">
import SeasonSnow from './SeasonSnow.vue'
import { ref, watch } from 'vue'

const props = defineProps<{ active: boolean }>()
const visible = ref(false)
watch(() => props.active, (active, _, onCleanup) => {
  if (!active) {
    visible.value = false
    return
  }
  const timer = setTimeout(() => { visible.value = true }, 180)
  onCleanup(() => clearTimeout(timer))
}, { immediate: true })
</script>

<style scoped lang="sass">
#loading
  position: fixed
  inset: 0
  z-index: 999
  display: flex
  flex-direction: column
  justify-content: center
  align-items: center
  background: var(--sw-page)

.spinner
  width: 104px
  height: 104px

.caption
  margin: 18px 0 0
  color: var(--sw-muted)
  font-size: 0.9rem
  font-weight: $font_weight_medium
  letter-spacing: 0.14em

.loading-leave-active
  pointer-events: none

@media (prefers-reduced-motion: no-preference)
  .loading-enter-active, .loading-leave-active
    transition: opacity 160ms ease-out
  .loading-enter-from, .loading-leave-to
    opacity: 0
</style>
