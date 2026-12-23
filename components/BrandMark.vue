<template lang="pug">
svg.brand-mark(
  ref="mark"
  :class="{ rotating: mode === 'loading' }"
  viewBox="0 0 160 160"
  aria-hidden="true"
  focusable="false"
)
  g.halves
    path.left(d="M74 29 A44 44 0 0 0 74 117 Z")
    path.right(d="M86 43 A44 44 0 0 1 86 131 Z")
  image.hat(v-if="christmas && mode === 'nav'" href="/brand/christmas/hat.svg" x="0" y="0" width="86" height="57" transform="translate(87 0) rotate(22)")
  template(v-if="christmas && mode === 'loading'")
    image.star(v-for="(star, i) in stars" :key="i" href="/brand/christmas/star.svg" :x="star.x" :y="star.y" :width="star.w" :height="star.w * 1.25" :style="{ animationDelay: -i * 0.65 + 's' }")
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { christmas } from '@/composables/season'

const stars = [{ x: 20, y: 21, w: 16 }, { x: 125, y: 112, w: 16 }, { x: 130, y: 41, w: 10 }]
const props = defineProps<{ mode: 'nav' | 'loading' }>()
const mark = ref<SVGSVGElement | null>(null)

function play() {
  const svg = mark.value
  if (!svg || props.mode !== 'nav' || !svg.getClientRects().length ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  const halves = svg.querySelectorAll('path')
  if (halves[0].getAnimations().length) return
  svg.querySelector('.hat')?.animate([
    { rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-4deg' }, { rotate: '0deg' }
  ], { duration: 800, easing: 'ease-in-out' })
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
  overflow: visible
.hat
  transform-box: fill-box
  transform-origin: center bottom
.hat, .star
  pointer-events: none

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
    .star
      animation: twinkle 1.9s ease-in-out infinite
    .halves
      transform-origin: 80px 80px
      animation: turn 1.6s cubic-bezier(.42, 0, .58, 1) infinite
    path
      animation: split 1.6s ease-in-out infinite
    .left
      --shift: -9px
    .right
      --shift: 9px

@keyframes twinkle
  0%, 100%
    opacity: .22
  45%, 60%
    opacity: 1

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
