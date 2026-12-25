<template lang="pug">
img.season-snowman(
  v-if="christmas"
  :class="{ docked }"
  src="/brand/christmas/snowman.svg"
  width="72"
  height="80"
  alt=""
  aria-hidden="true"
  draggable="false"
)
</template>

<script setup lang="ts">
import { christmas } from '@/composables/season'
defineProps<{ docked?: boolean }>()
</script>

<style scoped lang="sass">
.season-snowman
  display: none
  transform: scaleX(-1)
  pointer-events: none
  user-select: none
  &.docked
    display: block
    position: absolute
    left: 12px
    bottom: 3px
  @media screen and (min-width: $layout_desktop)
    &:not(.docked)
      display: block
      position: fixed
      z-index: 2
      left: calc(#{$sidebar_width} + max(24px, (100% - #{$sidebar_width} - #{$content_max}) / 2) + 12px)
      bottom: 36px
</style>
