<template lang="pug">
.spending-range
  .spending-range__top
    NuxtLink.spending-range__back(to="/records") 帳目總表
    h1 個人花費
  .spending-range__months
    label
      span 從
      input(
        type="month"
        aria-label="開始月份"
        :value="spendingRange.from"
        @input="onBound('from', $event)"
      )
    span.spending-range__to 至
    label
      span 到
      input(
        type="month"
        aria-label="結束月份"
        :value="spendingRange.to"
        @input="onBound('to', $event)"
      )
</template>

<script setup lang="ts">
import { useRecordsStore } from '@/store/records'

const recordsStore = useRecordsStore()
const { spendingRange } = storeToRefs(recordsStore)

const onBound = (bound: 'from' | 'to', event: Event) => {
  const value = (event.target as HTMLInputElement).value
  recordsStore.setSpendingBound(bound, value)
}
</script>

<style scoped lang="sass">
.spending-range
  width: 100%
  position: sticky
  top: 0
  z-index: 2
  background-color: $color_primary
  padding: 16px 20px 14px
  +max_width()

  &__top
    display: flex
    align-items: baseline
    justify-content: space-between
    margin-bottom: 12px

  h1
    color: #fff
    font-size: 1.05rem
    font-weight: $font_weight_semibold

  &__back
    color: rgba(#fff, 0.92)
    font-size: .85rem
    font-weight: $font_weight_medium

  &__months
    display: flex
    flex-direction: column
    align-items: stretch
    gap: 8px

  label
    display: flex
    align-items: center
    gap: 8px
    min-width: 0
    span
      flex-shrink: 0
      width: 1.2em
      color: rgba(#fff, 0.92)
      font-size: .8rem
      font-weight: $font_weight_medium

  input
    flex: 1
    width: auto
    min-width: 0
    height: 40px
    border: none
    border-radius: 999px
    background: #fff
    color: $color_ink
    font-size: 1rem
    padding: 0 12px
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06)
    appearance: auto
    -webkit-appearance: auto

  &__to
    display: none
    flex-shrink: 0
    color: rgba(#fff, 0.92)
    font-size: .85rem

  &.box-shadow
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08)

@media screen and (min-width: $layout_desktop)
  .spending-range
    width: #{"min(#{$content_max}, 100%)"}
    max-width: none
    margin-left: auto
    margin-right: auto
    border-radius: 20px 20px 0 0

    &__months
      flex-direction: row
      align-items: center

    label
      flex: 1

    &__to
      display: inline
</style>
