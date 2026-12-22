<template lang="pug">
svg.brand-mark(
  ref="mark"
  :class="{ rotating: mode === 'loading' }"
  viewBox="0 0 160 160"
  aria-hidden="true"
  focusable="false"
)
  g
    path.left(d="M74 29 A44 44 0 0 0 74 117 Z")
    path.right(d="M86 43 A44 44 0 0 1 86 131 Z")
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps<{ mode: 'nav' | 'loading' }>()
const mark = ref<SVGSVGElement | null>(null)

function play() {
  const svg = mark.value
  if (!svg || props.mode !== 'nav' || !svg.getClientRects().length ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  const halves = svg.querySelectorAll('path')
  if (halves[0].getAnimations().length) return
  halves.forEach((half, index) => {
    const side = index === 0 ? -1 : 1
    half.animate([
      { transform: 'translate(0, 0)', offset: 0, easing: 'ease-in-out' },
      { transform: `translate(${side * 12}px, ${-side * 7}px)`, offset: 0.35, easing: 'ease-in-out' },
      { transform: `translate(${-side * 3}px, ${-side * 8}px)`, offset: 0.6625, easing: 'ease-in-out' },
      { transform: 'translate(0, 0)' }
    ], 800)
  })
}

onMounted(play)
defineExpose({ play })
</script>

<style scoped lang="sass">
.brand-mark
  display: block
  flex-shrink: 0

.left
  fill: var(--sw-dark)

.right
  fill: var(--sw-primary)

.rotating
  .left
    fill: var(--sw-loading-left, var(--sw-dark))
  .right
    fill: var(--sw-action)

:global(:root[data-theme="dark"])
  --sw-loading-left: var(--sw-body)

@media (prefers-reduced-motion: no-preference)
  .rotating
    g
      transform-origin: 80px 80px
      animation: turn 1.6s cubic-bezier(.42, 0, .58, 1) infinite
    path
      animation: split 1.6s ease-in-out infinite
    .left
      --shift: -9px
    .right
      --shift: 9px

@keyframes turn
  0%
    transform: rotate(0deg)
  92%, 100%
    transform: rotate(360deg)

@keyframes split
  0%, 92%, 100%
    transform: translateX(0)
  46%
    transform: translateX(var(--shift))
</style>
