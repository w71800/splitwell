<template lang="pug">
.page
  SeasonSnow
  img.branch(v-if="christmas" src="/brand/christmas/branch.svg" alt="")
  img.branch.end(v-if="christmas" src="/brand/christmas/branch.svg" alt="")
  Auth
</template>

<script setup lang="ts">
import { christmas } from '@/composables/season'

</script>

<style scoped lang="sass">
.branch
  position: absolute
  top: 0
  left: 0
  width: min(34vw, 30vh, 300px)
  pointer-events: none
  &.end
    inset: auto 0 0 auto
    transform: rotate(180deg)

.page
  position: fixed
  width: 100vw
  height: 100vh
  left: 0
  top: 0
  z-index: 1000
  display: flex
  justify-content: center
  align-items: center
  background: linear-gradient(165deg, primary-alpha(0.16) 0%, rgba(var(--surface-rgb, 255, 255, 255), 0.92) 42%, $color_canvas 100%)
</style>
