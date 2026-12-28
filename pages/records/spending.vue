<template lang="pug">
.page
  SeasonSnow(ledger)
  .summary(v-if="personalSpending.months.length > 1")
    span 合計
    strong {{ formatCurrencyAmounts(personalSpending.totals) }}
  template(v-if="personalSpending.months.length > 0")
    section.month(v-for="group in personalSpending.months" :key="group.key")
      .month__header
        h2 {{ group.year }}年{{ group.month }}月
        p {{ formatCurrencyAmounts(group.totals) }}
      Record(
        v-for="item in group.items"
        :key="item.record.id"
        :record="item.record"
        mode="spending"
        :share="item.share"
      )
  .no-records(v-else)
    .text 這個區間沒有個人花費
</template>

<script setup lang="ts">
import { useRecordsStore } from '@/store/records'
import { formatCurrencyAmounts } from '@/utils/currency'

definePageMeta({
  layout: 'records'
})

const { personalSpending } = storeToRefs(useRecordsStore())
</script>

<style scoped lang="sass">
.page
  padding-bottom: 88px

.summary
  display: flex
  align-items: baseline
  justify-content: space-between
  flex-wrap: wrap
  gap: 4px 12px
  padding: 2px 8px 14px
  color: $color_ink
  font-size: .95rem
  font-weight: $font_weight_semibold
  font-variant-numeric: tabular-nums
  strong
    margin-left: auto
    max-width: 100%
    text-align: right
    overflow-wrap: anywhere

.month
  margin-bottom: 16px

  &__header
    display: flex
    align-items: baseline
    justify-content: space-between
    flex-wrap: wrap
    gap: 4px 12px
    padding: 4px 8px 6px
    h2
      font-size: .95rem
      font-weight: $font_weight_semibold
      color: $color_ink
    p
      margin: 0
      margin-left: auto
      max-width: 100%
      font-size: .85rem
      font-weight: $font_weight_medium
      color: $color_ink
      font-variant-numeric: tabular-nums
      text-align: right
      overflow-wrap: anywhere

.no-records
  text-align: center
  margin-top: 48px
  font-size: 1rem
  font-weight: $font_weight_medium
  color: $color_muted

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 8px
</style>
