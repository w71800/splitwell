<template lang="pug">
canvas.confetti(ref="canvas" aria-hidden="true" hidden)
</template>
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { celebration, christmas } from '@/composables/season'

const canvas = ref<HTMLCanvasElement>()
let frame = 0
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
function stop() {
  cancelAnimationFrame(frame)
  if (canvas.value) {
    canvas.value.hidden = true
    canvas.value.width = 0
  }
}

function play() {
  stop()
  const el = canvas.value
  if (!el || reduce.matches || !christmas.value) return
  const ctx = el.getContext('2d')
  if (!ctx) return
  const w = window.innerWidth
  const h = window.innerHeight
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  el.width = w * ratio
  el.height = h * ratio
  el.hidden = false
  ctx.scale(ratio, ratio)
  const colors = ['#C9A663', '#2F604D', '#A33E42', '#D7806D', '#71AC96', '#E3B74C', '#689FB7']
  const random = Math.random
  const start = performance.now()
  const bits = Array.from({ length: 136 }, (_, i) => ({
    side: i % 2 ? 1 : -1, delay: random() * 140 + (i % 5 === 0 ? 135 : 0),
    power: 1.92 + random() * .78, speed: .13 + random() * .82,
    phase: random() * Math.PI * 2, spin: 6 + random() * 12, size: 5 + random() * 6,
    color: colors[i % colors.length], round: i % 7 === 0
  }))
  const paint = (time: number) => {
    ctx.clearRect(0, 0, w, h)
    for (const bit of bits) {
      const t = (time - start - bit.delay) / 1000
      if (t < 0) continue
      const a = bit.phase + t * bit.spin
      const x = w * (.5 + bit.side * (.48 - bit.speed * (1 - Math.exp(-1.95 * t)))) + Math.sin(a * .44) * 8
      const y = h * (1.02 - bit.power * t + 1.56 * t * t) + 4 * Math.sin(a * .6)
      if (y > h + 16) continue
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a * .47)
      ctx.scale(1, .12 + .88 * Math.abs(Math.cos(a)))
      ctx.fillStyle = bit.color
      if (bit.round) {
        ctx.beginPath()
        ctx.arc(0, 0, bit.size * .57, 0, Math.PI * 2)
        ctx.fill()
      } else ctx.fillRect(-bit.size * .42, -bit.size * .8, bit.size * .84, bit.size * 1.6)
      ctx.restore()
    }
    if (time - start < 2250) frame = requestAnimationFrame(paint)
    else stop()
  }
  frame = requestAnimationFrame(paint)
}
watch(celebration, play)
watch(christmas, stop)
reduce.addEventListener('change', stop)
onBeforeUnmount(() => {
  reduce.removeEventListener('change', stop)
  stop()
})
</script>
<style scoped lang="sass">
.confetti
  position: fixed
  inset: 0
  width: 100%
  height: 100%
  z-index: 1090
  pointer-events: none
</style>
