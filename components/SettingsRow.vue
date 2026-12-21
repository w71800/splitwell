<template lang="pug">
NuxtLink.settings-row(:to="to")
  UiIcon.icon(:name="icon")
  span.label {{ label }}
  UiIcon.chevron(name="chevron-right")
</template>

<script setup lang="ts">
import type { UiIconName } from '@/components/UiIcon.vue'

defineProps<{
  to: string
  icon: UiIconName
  label: string
}>()
</script>

<style scoped lang="sass">
.settings-row
  position: relative
  display: flex
  align-items: center
  gap: 14px
  min-height: 56px
  padding: 0 16px
  color: $color_ink
  text-decoration: none
  transition: background-color 0.16s ease
  &:hover
    background: rgba($color_primary, 0.06)
  &:active
    background: rgba($color_primary, 0.1)

.icon
  flex-shrink: 0
  width: 24px
  height: 24px
  color: $color_dark

.label
  flex: 1
  font-size: 1rem
  font-weight: $font_weight_medium

.chevron
  flex-shrink: 0
  width: 18px
  height: 18px
  color: $color_muted
</style>
