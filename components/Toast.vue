<template lang="pug">
.toast-position(role="status" aria-live="polite" aria-atomic="true")
  Transition(name="toast" appear)
    .toast(v-if="toast" :class="toast.status")
      .toast-body(
        :key="toast.status + ':' + toast.text"
        :style="{ transform: offset ? 'translateY(' + offset + 'px)' : undefined }"
        :class="{ dragging: offset < 0 }"
        @pointerdown="start" @pointermove="move" @pointerup="release"
        @pointercancel="reset" @lostpointercapture="reset"
      )
        .badge
          UiIcon(:name="icons[toast.status]")
        span {{ toast.text }}
        .sparkles(v-if="christmas && toast.status === 'success'" aria-hidden="true")
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { christmas } from '@/composables/season'
import { toastDuration, toastKey } from '@/utils/composable'
import UiIcon from './UiIcon.vue'

const toast = inject(toastKey)!
const icons = { success: 'check', info: 'info', warning: 'alert-triangle', error: 'alert-circle' } as const
const offset = ref(0)
let drag: { id: number; y: number } | undefined

function reset() {
  drag = undefined
  offset.value = 0
}

watch(toast, (message, _, onCleanup) => {
  reset()
  if (!message) return
  const timer = setTimeout(() => {
    if (toast.value === message) toast.value = null
  }, toastDuration[message.status])
  onCleanup(() => clearTimeout(timer))
}, { immediate: true })

function start(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  const target = event.currentTarget as HTMLElement
  target.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, y: event.clientY }
}

function move(event: PointerEvent) {
  if (drag?.id === event.pointerId) offset.value = Math.min(0, event.clientY - drag.y)
}

function release(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  if (event.clientY <= drag.y - 32) toast.value = null
  reset()
}
</script>

<style scoped lang="sass">
.toast-position
  position: fixed
  z-index: 1100
  top: calc(16px + env(safe-area-inset-top, 0px))
  inset-inline: 16px
  margin-inline: auto
  width: fit-content
  max-width: min(380px, calc(100% - 32px))
  pointer-events: none
  @media (min-width: $layout_desktop)
    top: 20px
    left: auto
    right: 20px
    margin: 0

.toast
  --tone: var(--sw-link)
  --soft: var(--sw-selected)
  &.success
    --tone: var(--sw-success)
    --soft: var(--sw-success-bg)
  &.warning
    --tone: var(--sw-attention)
    --soft: var(--sw-attention-bg)
  &.error
    --tone: var(--sw-error)
    --soft: var(--sw-error-bg)

.toast-body
  display: flex
  align-items: center
  gap: 12px
  padding: 12px 18px 12px 14px
  background: var(--sw-panel)
  color: var(--sw-body)
  border: 1px solid var(--sw-line)
  border-radius: 16px
  box-shadow: 0 8px 24px rgba($color_ink, .12)
  font-size: 15px
  font-weight: $font_weight_medium
  line-height: 1.5
  overflow-wrap: anywhere
  pointer-events: auto
  touch-action: pan-x pinch-zoom
  user-select: none
  .badge
    display: grid
    place-items: center
    width: 34px
    height: 34px
    flex: none
    border-radius: 50%
    background: var(--soft)
    color: var(--tone)
    svg
      width: 20px
      height: 20px

.toast-leave-active .toast-body
  pointer-events: none

.sparkles
  position: absolute
  top: -10px
  right: -5px
  width: 32px
  height: 26px
  pointer-events: none
  background: url('/brand/christmas/star.svg') right 3px top 1px / 16px 20px no-repeat, url('/brand/christmas/star.svg') left 2px bottom 2px / 9px 12px no-repeat

@keyframes glint
  0%, 100%
    opacity: .45
  50%
    opacity: 1

@media (prefers-reduced-motion: no-preference)
  .sparkles
    animation: glint 1.1s ease-in-out 2
  .toast-enter-active
    transition: opacity 240ms ease-out, transform 240ms cubic-bezier(.2,.75,.24,1)
  .toast-leave-active
    transition: opacity 180ms ease-in, transform 180ms ease-in
  .toast-enter-from, .toast-leave-to
    opacity: 0
    transform: translateY(-14px)
  .toast-body:not(.dragging)
    transition: transform 160ms ease-out
  .success :deep(path)
    stroke-dasharray: 24
    animation: draw-check 320ms ease-out both

@keyframes draw-check
  from
    stroke-dashoffset: 24
  to
    stroke-dashoffset: 0
</style>
