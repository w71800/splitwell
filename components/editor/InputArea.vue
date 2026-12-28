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
    .currency-picker(ref="currencyPickerRoot")
      button.currency(
        type="button"
        :class="{ active: isCurrencyListActive }"
        :aria-expanded="isCurrencyListActive"
        aria-label="選擇幣別"
        @click="isCurrencyListActive = !isCurrencyListActive"
      )
        span {{ record.currency }}
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M6 9.5l6 6 6-6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round")
      .currency-list(:class="{ active: isCurrencyListActive }")
        button.currency-item(
          v-for="currency in currencyList"
          :key="currency"
          type="button"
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
import { onClickOutside } from '@vueuse/core'
import { useEditorStore } from '@/store/editor'
import { storeToRefs } from 'pinia'
import DatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css';
import { SUPPORTED_CURRENCIES, normalizeCurrency, type CurrencyCode } from '@/utils/currency'

const currencyList = [...SUPPORTED_CURRENCIES]
const editorStore = useEditorStore()

const { record, isEditorShowing } = storeToRefs(editorStore)
const isCurrencyListActive = ref(false)
const currencyPickerRoot = ref<HTMLElement | null>(null)

onClickOutside(currencyPickerRoot, () => {
  isCurrencyListActive.value = false
})

const displayDate = computed(() => {
  return (date: Date) => {
    const isToday = date.toDateString() === new Date().toDateString()
    return isToday ? '今天' : date.toISOString().split('T')[0]
  }
})

const setCurrency = (currency: CurrencyCode) => {
  record.value.currency = currency
  isCurrencyListActive.value = false
}

watch(record, (current) => {
  const next = normalizeCurrency(current.currency)
  if (current.currency !== next) current.currency = next
}, { immediate: true })

watch(isEditorShowing, () => {
  isCurrencyListActive.value = false
})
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
      color: $color_text
      opacity: 1
      font-weight: $font_weight_regular
    
  
  .input_wrapper 
    &.item-name
      input
        width: 100%
        text-align: left
    &.value
      min-width: 0
      input
        flex: 1
        min-width: 0
        width: auto
      .currency-picker
        position: relative
        margin-left: 12px
        flex-shrink: 0
      .currency
        position: relative
        display: inline-flex
        align-items: center
        gap: 2px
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
          color: $color_dark
          transition: transform 0.16s ease, color 0.16s ease
        &:hover
          border-color: $color_primary
          background: primary-alpha(0.08)
        &.active
          border-color: $color_primary
          background: $color_soft
          color: $color_ink
          svg
            color: $color_dark
            transform: rotate(180deg)
  
  .currency-list
    display: none
    position: absolute
    border-radius: 12px
    top: calc(100% + 8px)
    right: 0
    min-width: 100%
    font-size: 0.95rem
    flex-direction: column
    background-color: #fff
    z-index: 100
    border: 1px solid $color_line
    box-shadow: $shadow_float
    .currency-item
      padding: 8px 16px
      cursor: pointer
      text-align: left
      color: $color_ink
      white-space: nowrap
      border: none
      background: transparent
      &:hover
        background: primary-alpha(0.06)

.currency-list
  &.active
    display: flex !important
  .currency-item
    &:not(.active)
      color: $color_muted
    &.active
      font-weight: $font_weight_semibold
      color: $color_dark

</style>
