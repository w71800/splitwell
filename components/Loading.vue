<template lang="pug">
  #loading
    .spinner
      .spinner-dots(v-for="i in 3" :key="i" :style="{ '--index': i - 1 }")
    p.caption
      | 載入中
      span.mark(v-for="i in 3" :key="`mark-${i}`" :style="{ '--index': i - 1 }") .
</template>

<style scoped lang="sass">
@keyframes hop
  0%, 100%
    transform: translateY(0) scale(1, 1)
  12%
    transform: translateY(4px) scale(1.35, 0.62)
  30%
    transform: translateY(-22px) scale(0.92, 1.08)
  48%
    transform: translateY(-34px) scale(1, 1)
  66%
    transform: translateY(4px) scale(1.4, 0.58)
  80%
    transform: translateY(-10px) scale(0.94, 1.08)
  92%
    transform: translateY(0) scale(1.1, 0.9)

@keyframes blink
  0%, 100%
    opacity: 0.2
  48%
    opacity: 1

#loading
  +block_size(100vw, 100vh)
  background-color: rgba(#D5D5D5, 0.2)
  z-index: 999
  position: fixed
  top: 0
  left: 0
  display: flex
  flex-direction: column
  justify-content: center
  align-items: center
  backdrop-filter: blur(8px)
  -webkit-backdrop-filter: blur(8px)

.spinner
  display: flex
  align-items: flex-end
  justify-content: center
  gap: 14px
  height: 72px
  .spinner-dots
    +block_size(16px)
    background-color: $color_primary
    border-radius: 50%
    transform-origin: center center
    animation: hop 1.15s cubic-bezier(0.4, 0, 0.2, 1) infinite
    animation-delay: calc(var(--index) * 0.18s)

.caption
  margin-top: 18px
  color: $color_primary
  font-size: 0.9rem
  font-weight: $font_weight_medium
  letter-spacing: 0.14em

.mark
  display: inline-block
  animation: blink 1.15s ease-in-out infinite
  animation-delay: calc(var(--index) * 0.18s)
</style>
