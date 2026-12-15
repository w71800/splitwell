<template lang="pug">
.styled-button(:style="{ '--theme-color': computedBackgroundColor }")
  slot
</template>

<script setup lang="ts">
const props = defineProps<{
  themeColor: string
}>()

const computedBackgroundColor = computed(() => {
  switch (props.themeColor) {
    case 'primary':
      return "#35b78d"
    case 'secondary':
      return "#ff5216"
    default:
      return props.themeColor
  }
})
</script>

<style scoped lang="sass">
.styled-button
  width: fit-content
  padding: 8px 16px
  border-radius: 999px
  color: white
  cursor: pointer
  background-color: var(--theme-color)
  font-weight: $font_weight_semibold
  letter-spacing: 0.04em
  box-shadow: 0 6px 16px rgba(36, 49, 44, 0.12)
  transition: filter 0.16s ease, transform 0.16s ease
  &:hover
    filter: brightness(1.06)
  &:active
    box-shadow: none
    transform: translateY(1px)

</style>