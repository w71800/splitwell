<template lang="pug">
.snow-bank(v-if="christmas" aria-hidden="true")
  svg(viewBox="0 0 390 24" preserveAspectRatio="none")
    path(fill="#E4EEE9" stroke="#CDDFD7" stroke-width="1.2" d="M-1 16 Q9 6 26 10 Q43 15 62 12 C83 2 96 15 116 14 Q141 9 155 16 L230 17 C246 11 263 15 274 13 C288 11 290 4 307 7 S325 17 340 15 C361 15 370 6 391 12 V25 H-1Z")
  SeasonSnowman(v-if="snowman" docked)
  svg(viewBox="0 0 390 24" preserveAspectRatio="none")
    path(fill="#fff" d="M0 20 Q13 8 32 11 T67 10 Q82 4 103 18 Q121 20 143 17 T180 20 H242 Q259 16 273 18 T309 12 Q325 17 336 18 Q365 12 390 17 V24 H0Z")
    path(fill="none" stroke="#DCE5DD" d="M0 22 Q31 24 60 21 T125 22 T198 21 T284 22 T390 20")
</template>

<script setup lang="ts">
import { christmas } from '@/composables/season'
import SeasonSnowman from './SeasonSnowman.vue'

defineProps<{ snowman: boolean }>()
</script>

<style scoped lang="sass">
.snow-bank
  position: absolute
  inset: auto 0 100%
  height: 24px
  pointer-events: none
  user-select: none
  svg
    position: absolute
    inset: 0
    width: 100%
    height: 100%
</style>
