<template lang="pug">
.styled-button(:class="tone" :style="customStyle")
  slot
</template>

<script setup lang="ts">
const props = defineProps<{
  themeColor: string
}>()

const tone = computed(() => {
  if (props.themeColor === 'primary' || props.themeColor === 'secondary') return props.themeColor
  return 'custom'
})

const customStyle = computed(() => {
  if (tone.value !== 'custom') return undefined
  return { backgroundColor: props.themeColor }
})
</script>

<style scoped lang="sass">
.styled-button
  width: fit-content
  padding: 8px 16px
  border-radius: 999px
  color: $color_surface
  cursor: pointer
  background-color: $color_primary
  font-weight: $font_weight_semibold
  letter-spacing: 0.04em
  border: 1px solid transparent
  box-shadow: 0 6px 16px rgba(40, 61, 54, 0.12)
  transition: background-color 0.16s ease, transform 0.16s ease
  &:active
    box-shadow: none
    transform: translateY(1px)

  &.primary
    +press_primary

  &.secondary
    background-color: $color_surface
    color: $color_ink
    border-color: $color_primary
    &:hover,
    &:active
      background-color: $color_soft
      box-shadow: inset 0 0 0 1px $color_primary

  &.custom
    color: $color_surface
</style>
