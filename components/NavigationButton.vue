<template lang="pug">
.navigation-button
  .icon(v-if="option.type == 'icon'")
    img(:src="option.icon")
  .text(v-if="option.type == 'text'")
    span {{ option.text }}
</template>

<script setup lang="ts">
import type { Icon, Text } from '@/utils/topbarConfig'



defineProps<{
  option: Icon | Text
}>()
</script>

<style scoped lang="sass">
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
    color: $color_primary
</style>
