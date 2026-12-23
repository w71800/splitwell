<template lang="pug">
NuxtLink.settings-row(v-if="to" :to="to")
  UiIcon.icon(:name="icon" :festive="true")
  span.label {{ label }}
  UiIcon.chevron(name="chevron-right")
button.settings-row(v-else type="button" @click="emit('click')")
  UiIcon.icon(:name="icon" :festive="true")
  span.label {{ label }}
</template>

<script setup lang="ts">
import type { UiIconName } from '@/components/UiIcon.vue'

defineProps<{
  to?: string
  icon: UiIconName
  label: string
}>()

const emit = defineEmits<{
  click: []
}>()
</script>

<style scoped lang="sass">
.settings-row
  position: relative
  display: flex
  align-items: center
  gap: 14px
  width: 100%
  min-height: 56px
  padding: 0 16px
  border: none
  background: transparent
  color: $color_ink
  font: inherit
  text-align: left
  text-decoration: none
  cursor: pointer
  transition: background-color 0.16s ease
  &:hover
    background: primary-alpha(0.06)
  &:active
    background: primary-alpha(0.1)

.settings-row .icon
  flex-shrink: 0
  width: 24px
  height: 24px
  color: $color_dark

.label
  flex: 1
  font-size: 1rem
  font-weight: $font_weight_medium

.settings-row .chevron
  flex-shrink: 0
  width: 18px
  height: 18px
  color: $color_muted
</style>
