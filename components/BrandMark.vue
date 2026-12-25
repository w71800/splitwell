<template lang="pug">
svg.brand-mark(
  ref="mark"
  :class="{ rotating: mode === 'loading', winter: christmas }"
  viewBox="0 0 160 160"
  aria-hidden="true"
  focusable="false"
)
  g.halves
    path.left(d="M74 29 A44 44 0 0 0 74 117 Z")
    path.right(d="M86 43 A44 44 0 0 1 86 131 Z")
  ellipse.contact(v-if="christmas && mode === 'loading'" cx="116" cy="46" rx="21" ry="4" transform="rotate(22 116 46)")
  g.hat-lift(v-if="christmas")
    image.hat(href="/brand/christmas/hat.svg" x="85" y="-5" width="86" height="57")
  template(v-if="christmas && mode === 'loading'")
    image.star(v-for="(star, i) in stars" :key="i" href="/brand/christmas/star.svg" :x="star.x" :y="star.y" :width="star.w" :height="star.w * 1.25" :style="{ animationDelay: -i * 0.65 + 's' }")
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { christmas } from '@/composables/season'

const stars = [{ x: 20, y: 21, w: 16 }, { x: 125, y: 112, w: 16 }, { x: 130, y: 41, w: 10 }]
const props = defineProps<{ mode: 'nav' | 'loading' | 'static' }>()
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
  transform-origin: 36% 85%
  transform: rotate(22deg)
.contact
  pointer-events: none
  fill: #14231f55
  filter: blur(2px)
  opacity: .6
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
    &.winter
      --cycle: 1.85s
      .halves
        animation: winter-turn var(--cycle) infinite
      path
        animation: none
      .hat-lift
        animation: hat-lift var(--cycle) infinite
      .hat
        animation: hat-bounce var(--cycle) infinite
      .contact
        animation: contact var(--cycle) infinite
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

@keyframes winter-turn
  0%
    transform: rotate(0)
    animation-timing-function: ease-in
  16%
    transform: rotate(14deg)
    animation-timing-function: cubic-bezier(.32,.08,.54,1)
  73%, 100%
    transform: rotate(360deg)

// Use SVG user units instead of percentage offsets on the image.
// 57-unit hat height × 1.98 = 112.86 units at the apex.
@keyframes hat-lift
  0%, 5%, 89%, 100%
    transform: translateY(0)
    animation-timing-function: ease-in-out
  14%
    transform: translateY(3.42px)
    animation-timing-function: ease-in
  18%
    transform: translateY(-5.13px)
    animation-timing-function: cubic-bezier(.32,.66,.64,1)
  45%
    transform: translateY(-112.86px)
    animation-timing-function: cubic-bezier(.36,0,.68,.34)
  73%
    transform: translateY(0)
    animation-timing-function: ease-out
  76%
    transform: translateY(3.42px)
    animation-timing-function: ease-in
  79%
    transform: translateY(-1.71px)
    animation-timing-function: ease-out
  84%
    transform: translateY(-13.11px)
    animation-timing-function: ease-in

@keyframes hat-bounce
  0%, 96%, 100%
    transform: rotate(22deg) scale(1)
  5%
    transform: rotate(20deg)
    animation-timing-function: ease-in-out
  14%
    transform: rotate(28deg) scale(1.15,.66)
    animation-timing-function: ease-in
  18%
    transform: rotate(15deg) scale(.84,1.27)
    animation-timing-function: cubic-bezier(.32,.66,.64,1)
  45%
    transform: rotate(-6deg) scale(1.04,.97)
    animation-timing-function: cubic-bezier(.36,0,.68,.34)
  73%
    transform: rotate(22deg) scale(.91,1.14)
    animation-timing-function: ease-out
  76%
    transform: rotate(26deg) scale(1.16,.68)
    animation-timing-function: ease-in
  79%
    transform: rotate(20deg) scale(.94,1.12)
    animation-timing-function: ease-out
  84%
    transform: rotate(16deg) scale(1)
    animation-timing-function: ease-in
  89%
    transform: rotate(22deg) scale(1)
    animation-timing-function: ease-out
  91%
    transform: rotate(23deg) scale(1.06,.91)
  94%
    transform: rotate(21deg) scale(.99,1.03)

@keyframes contact
  0%, 14%, 73%, 78%, 90%, 100%
    opacity: .6
  23%, 64%
    opacity: 0
  84%
    opacity: .18
</style>
