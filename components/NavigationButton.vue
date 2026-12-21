<template lang="pug">
.navigation-button
  .spinner(v-if="busy" role="status" aria-label="送出中")
  template(v-else)
    .icon(v-if="option.type == 'icon'")
      img(:src="option.icon")
    .text(v-if="option.type == 'text'")
      span {{ option.text }}
</template>

<script setup lang="ts">
import type { Icon, Text } from '@/utils/topbarConfig'



defineProps<{
  option: Icon | Text
  busy?: boolean
}>()
</script>

<style scoped lang="sass">
@keyframes spin
  to
    transform: rotate(360deg)

.navigation-button
  font-size: 0
  display: flex
  align-items: center
  justify-content: center
  .icon
    +block_size(22px)
    display: flex
  img
    +block_size(100%)
    object-fit: contain
  .text
    white-space: nowrap
    font-size: 1rem
    font-weight: $font_weight_semibold
    color: $color_dark

.spinner
  +block_size(20px)
  border: 2px solid rgba($color_primary, 0.25)
  border-top-color: $color_primary
  border-radius: 50%
  animation: spin 0.8s linear infinite

@media (prefers-reduced-motion: reduce)
  .spinner
    animation-duration: 2.4s
</style>
