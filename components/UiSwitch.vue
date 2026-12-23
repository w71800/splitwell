<template lang="pug">
button.ui-switch(type="button" role="switch" :aria-checked="checked" @click="checked = !checked")
  span {{ label }}
  span.track(aria-hidden="true")
</template>
<script setup lang="ts">
defineProps<{ label: string }>()
const checked = defineModel<boolean>({ required: true })
</script>
<style scoped lang="sass">
.ui-switch
  display: flex
  align-items: center
  justify-content: space-between
  gap: 12px
  width: 100%
  min-height: 44px
  padding: 0
  background: transparent
  color: inherit
  font: inherit
  border: none
  cursor: pointer
  &:focus-visible
    outline: 2px solid var(--sw-focus)
    outline-offset: 3px
  .track
    flex: none
    width: 46px
    height: 28px
    border-radius: 16px
    background: var(--sw-line)
    box-shadow: inset 0 0 0 1px var(--sw-outline)
    &::after
      content: ''
      display: block
      margin: 3px
      width: 22px
      height: 22px
      border-radius: 50%
      background: var(--sw-body)
  &[aria-checked=true] .track
    background: var(--sw-action)
    &::after
      background: var(--sw-on-action)
      transform: translateX(18px)
  @media (prefers-reduced-motion: no-preference)
    .track, .track::after
      transition: transform 200ms cubic-bezier(.2,.8,.2,1), background-color 200ms ease
</style>
