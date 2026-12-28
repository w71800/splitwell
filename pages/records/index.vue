<template lang="pug">
.page
  SeasonSnow(ledger)
  NuxtLink.spending-entry(to="/records/spending")
    span.label 個人花費
    span.meta 依月份查看
  .records(v-if="displayRecords.length > 0")
    section.month(v-for="group in monthlyGroups" :key="group.key")
      .month__header
        h2 {{ group.year }}年{{ group.month }}月
        p {{ formatCurrencyAmounts(group.totals) }}
      Record(v-for="record in group.records" :key="record.id" :record="record")
  .no-records(v-else)
    .text 目前無帳目紀錄
  SeasonSnowman
</template>

<script setup lang="ts">
import SeasonSnow from '@/components/SeasonSnow.vue'
import SeasonSnowman from '@/components/SeasonSnowman.vue'
import { useRecordsStore } from '@/store/records'
import { filterRecords } from '@/utils/utils'
import { formatCurrencyAmounts } from '@/utils/currency'
import { selectMonthlyRecordTotals } from '@/utils/monthlyTotals'
import { ref, provide, inject } from 'vue'

definePageMeta({
  layout: 'records'
})

const { records } = storeToRefs(useRecordsStore())

const activeTags = inject<Ref<string[]>>('activeTags')
const searchText = inject<Ref<string>>('searchText')

const displayRecords = computed(() => filterRecords(records.value, { tags: activeTags.value, searchText: searchText.value }))
const monthlyGroups = computed(() => selectMonthlyRecordTotals(displayRecords.value))

</script>
<style scoped lang="sass">
.page
  padding-bottom: 88px
.spending-entry
  display: flex
  align-items: center
  justify-content: space-between
  margin-bottom: 12px
  padding: 12px 14px
  border-radius: 12px
  background: var(--season-soft, #{primary-alpha(0.1)})
  color: $color_ink
  .label
    font-size: .95rem
    font-weight: $font_weight_semibold
  .meta
    font-size: .8rem
    font-weight: $font_weight_medium
    color: $color_dark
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
  min-height: var(--empty-snow-height, auto)
  text-align: center
  margin-top: 48px
  font-size: 1rem
  font-weight: $font_weight_medium
  color: $color_muted

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 8px
</style>
