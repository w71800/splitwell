<!-- 
  @todo: 
  - 還沒有引入資料的繫結
-->

<template lang="pug">
.user_inputs
  .input_wrapper.item-name
    input(type="text" v-model="record.title" placeholder="項目名稱")
  .input_wrapper.value
    input(
      type="text"
      v-model.number="record.value"
      placeholder="金額"
    )
    span.currency-label TWD
    //- 幣值切換先停用，元件留著
    button.currency(
      v-if="false"
      type="button"
      :class="{ active: isCurrencyListActive }"
      @click="isCurrencyListActive = !isCurrencyListActive"
    )
      span {{ record.currency }}
      svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
        path(d="M6 9.5l6 6 6-6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round")
      .currency-list(:class="{ active: isCurrencyListActive }")
        .currency-item(
          v-for="currency in currencyList"
          :key="currency"
          @click="setCurrency(currency)"
          :class="{ active: currency === record.currency }"
        ) {{ currency }}
  .input_wrapper.date
    .icon 
      img(:src="'/icons/calendar.png'")
    DatePicker(
      v-model="record.fullDate" 
      hide-input-icon
      auto-apply
      :clearable="false"
      :enable-time-picker="false"
      :time-picker="false"
      :format="displayDate"
      :ui=`{
        input: 'datepicker__input'
      }`
    )
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useEditorStore } from '@/store/editor'
import { storeToRefs } from 'pinia'
import DatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css';

const currencyList = ['TWD', 'USD', 'JPY']
const editorStore = useEditorStore()

const { record } = storeToRefs(editorStore)
const isCurrencyListActive = ref(false)


const displayDate = computed(() => {
  return (date: Date) => {
    const isToday = date.toDateString() === new Date().toDateString()
    return isToday ? '今天' : date.toISOString().split('T')[0]
  }
})

const setCurrency = (currency: string) => {
  record.value.currency = currency
}



watch(record, (current) => {
  if (current.currency !== 'TWD') current.currency = 'TWD'
}, { immediate: true })
</script>

<style scoped lang="sass">
.user_inputs
  padding: 28px 0 8px
  display: flex
  flex-direction: column
  gap: 28px
  margin-bottom: 8px
  .input_wrapper
    display: flex
    align-items: center
    .icon
      margin-right: 14px
      flex-shrink: 0
      +block_size(22px)
      img
        +block_size(100%)
        object-fit: contain
    input
      font-size: 1.25rem
      font-weight: $font_weight_semibold
      color: $color_ink
      border-bottom: 1px solid $color_line
      text-align: left
      min-width: 100px
    input::placeholder
      color: rgba($color_muted, 0.7)
      font-weight: $font_weight_regular
    
  
  .input_wrapper 
    &.item-name
      input
        width: 100%
        text-align: left
    &.value
      input
        flex: 1
        min-width: 0
        width: auto
      .currency-label
        margin-left: 12px
        flex-shrink: 0
        color: $color_muted
        font-size: 0.95rem
        font-weight: $font_weight_medium
      .currency
        position: relative
        display: inline-flex
        align-items: center
        gap: 2px
        margin-left: 12px
        flex-shrink: 0
        padding: 6px 8px 6px 12px
        border: 1px solid $color_line
        border-radius: 999px
        background: #f7faf8
        color: $color_ink
        font-size: 0.95rem
        font-weight: $font_weight_semibold
        line-height: 1
        cursor: pointer
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease
        svg
          width: 16px
          height: 16px
          color: $color_muted
          transition: transform 0.16s ease, color 0.16s ease
        &:hover
          border-color: rgba($color_primary, 0.45)
          background: rgba($color_primary, 0.08)
        &.active
          border-color: rgba($color_primary, 0.45)
          background: rgba($color_primary, 0.12)
          color: $color_primary
          svg
            color: $color_primary
            transform: rotate(180deg)
  
  .currency-list
    height: 0px
    overflow: hidden
    position: absolute
    border-radius: 12px
    bottom: 0px
    right: 0
    min-width: 100%
    transform: translateY(calc(100% + 8px))
    font-size: 0.95rem
    flex-direction: column
    background-color: #fff
    z-index: 100
    border: 1px solid $color_line
    box-shadow: $shadow_float
    opacity: 0
    transition: height 0.2s, opacity 0.2s
    .currency-item
      padding: 8px 16px
      cursor: pointer
      text-align: left
      color: $color_ink
      white-space: nowrap
      &:hover
        background: rgba($color_primary, 0.06)

.currency-list
  &.active
    display: flex !important
    height: auto
    opacity: 1
  .currency-item
    &:not(.active)
      color: $color_muted
    &.active
      font-weight: $font_weight_semibold
      color: $color_primary

</style>