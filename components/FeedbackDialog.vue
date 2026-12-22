<template lang="pug">
dialog.sw-dialog(
  ref="modal" aria-labelledby="feedback-title" aria-describedby="feedback-message"
  :class="[item?.tone, { leaving }]" @cancel.prevent="dismiss()" @click.self="dismiss()"
)
  section(v-if="item" ref="panel")
    header(
      @pointerdown="start" @pointermove="move" @pointerup="release"
      @pointercancel="reset" @lostpointercapture="reset"
    )
      .handle(aria-hidden="true")
      .badge
        UiIcon(:name="item.icon")
      h2#feedback-title {{ item.title }}
    p#feedback-message {{ item.message }}
    footer
      button.cancel(v-if="!item.single" type="button" autofocus @click="dismiss()") 取消
      button.action(type="button" :autofocus="item.single" @click="dismiss(true)") {{ item.action }}
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { activeDialog as item, finishDialog } from '@/utils/feedback'
import UiIcon from './UiIcon.vue'

const modal = ref<HTMLDialogElement>()
const panel = ref<HTMLElement>()
const leaving = ref(false)
let drag: { id: number; y: number; distance: number } | undefined
let animation: Animation | undefined
let previous: HTMLElement | null
const phone = () => getComputedStyle(modal.value!).getPropertyValue('--sheet').trim() === '1'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function animate(frames: Keyframe[], duration: number) {
  animation?.cancel()
  if (reduced() || !panel.value?.animate) return
  animation = panel.value.animate(frames, { duration, easing: 'cubic-bezier(.2,.75,.24,1)', fill: 'both' })
  return animation.finished.catch(() => {})
}

function cleanup() {
  animation?.cancel()
  drag = undefined
  if (modal.value?.open) modal.value.close()
  if (previous?.isConnected) previous.focus({ preventScroll: true })
  previous = null
  leaving.value = false
}

function present(value: typeof item.value) {
  if (!value) return cleanup()
  previous = document.activeElement as HTMLElement | null
  modal.value!.showModal()
  const sheet = phone()
  animate([{ transform: sheet ? 'translateY(100%)' : 'scale(.94)', opacity: sheet ? 1 : 0 },
    { transform: 'none', opacity: 1 }], sheet ? 280 : 240)
}

watch(item, present, { flush: 'post' })
onMounted(() => { if (item.value) present(item.value) })

async function dismiss(accepted = false) {
  const current = item.value
  if (leaving.value || !current || !panel.value) return
  leaving.value = true
  drag = undefined
  const sheet = phone()
  await animate([{ transform: getComputedStyle(panel.value).transform, opacity: 1 },
    { transform: sheet ? 'translateY(105%)' : 'scale(.96)', opacity: sheet ? 1 : 0 }], sheet ? 200 : 160)
  if (item.value === current) finishDialog(accepted)
}

function start(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0 || leaving.value || !phone() || panel.value!.scrollTop > 0) return
  animation?.cancel()
  const target = e.currentTarget as HTMLElement
  target.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, y: e.clientY, distance: 0 }
}

function move(e: PointerEvent) {
  if (drag?.id !== e.pointerId) return
  drag.distance = Math.max(0, e.clientY - drag.y)
  panel.value!.style.transform = `translateY(${drag.distance}px)`
}

function reset() {
  if (!drag) return
  const y = drag.distance
  drag = undefined
  panel.value!.style.transform = ''
  if (y) animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(-3px)' }, { transform: 'none' }], 240)
}

function release(e: PointerEvent) {
  if (drag?.id !== e.pointerId) return
  if (drag.distance > panel.value!.offsetHeight * .28) void dismiss()
  else reset()
}

onBeforeUnmount(() => {
  cleanup()
  finishDialog()
})
</script>

<style scoped lang="sass">
:global(html:has(dialog.sw-dialog[open]))
  overflow: hidden

.sw-dialog
  --sheet: 1
  --tone: var(--sw-action)
  --ink: var(--sw-on-action)
  --soft: var(--sw-selected)
  position: fixed
  inset: auto 0 0 0
  margin: 0 auto
  width: 100%
  max-width: 480px
  max-height: none
  padding: 0
  border: 0
  background: transparent
  color: var(--sw-body)
  overflow: visible
  text-align: center
  &:not([open])
    display: none
  &.danger
    --tone: var(--sw-destructive)
    --ink: var(--sw-on-destructive)
    --soft: var(--sw-error-bg)
  &.warning
    --tone: var(--sw-attention)
    --soft: var(--sw-attention-bg)
  &::backdrop
    background: rgba($color_ink, .42)
    backdrop-filter: blur(4px)
    animation: shade 180ms both
  &.leaving::backdrop
    animation: fade 160ms both
  section
    max-height: 92vh
    max-height: 92dvh
    overflow-y: auto
    overscroll-behavior: contain
    box-sizing: border-box
    padding: 0 24px calc(16px + env(safe-area-inset-bottom))
    background: var(--sw-panel)
    border-radius: 28px 28px 0 0
    box-shadow: 0 18px 70px rgba($color_ink, .16)
    overflow-wrap: anywhere
  header
    touch-action: none
    user-select: none
  .handle
    display: grid
    place-items: center
    height: 44px
    &::after
      content: ''
      width: 42px
      height: 5px
      background: var(--sw-line)
      border-radius: 5px
  .badge
    display: grid
    place-items: center
    margin: auto
    width: 68px
    height: 68px
    border-radius: 50%
    color: var(--tone)
    background: var(--soft)
    svg
      width: 32px
      height: 32px
  h2
    font-size: 22px
    margin: 18px 0 6px
    line-height: 1.4
  p
    margin: 0
    color: var(--sw-muted)
    font-size: 15px
    line-height: 1.75
    white-space: pre-line
  footer
    display: flex
    flex-direction: column-reverse
    gap: 6px
    margin-top: 26px
  button
    flex: 1
    min-height: 50px
    border: none
    border-radius: 14px
    background: transparent
    font: inherit
    font-weight: 600
    color: inherit
    cursor: pointer
    &:focus-visible
      outline: 2px solid var(--sw-focus)
      outline-offset: 2px
  .action
    color: var(--ink)
    background: var(--tone)
  @media (min-width: $layout_desktop)
    --sheet: 0
    inset: 0
    margin: auto
    max-width: 420px
    section
      border-radius: 24px
      padding: 32px
    header
      touch-action: auto
    .handle
      display: none
    footer
      flex-direction: row
      gap: 12px
    .cancel
      background: var(--sw-selected)
  @media (prefers-reduced-motion: reduce)
    &::backdrop, &.leaving::backdrop
      animation: none

@keyframes shade
  from
    opacity: 0

@keyframes fade
  to
    opacity: 0
</style>
