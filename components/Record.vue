<!-- 
 @todo:
 * - 從該資料的 payer 是否是使用者，來決定 isPayer 的值 
 * - 完善計算的邏輯
 * - 從朋友端那邊進來，顯示的債務值，應該是只有針對該朋友，而非總和的債務
-->

<template lang="pug">
.record(v-if="isSpending")
  NuxtLink(:to="`/records/${recordId}`")
  .record__date
    .month {{ getSingleDigitMonth(spendingMonth) }}月
    .day {{ spendingDay }}
  .record__content
    h2.title {{ title }}
    p.description {{ payerStr }}
  .record__hint
    h3.title.title--spent 花費
    p.value {{ formattedShare }}
.record(v-else-if="!isSettlement")
  NuxtLink(:to="`/records/${recordId}`")
  .record__date
    .month {{ getSingleDigitMonth(month) }}月
    .day {{ date }}
  .record__content
    h2.title {{ title }}
    p.description {{ payerStr }}
  .record__hint
    h3.title(:class="titleClass") {{ hintTitle }}
    p.value {{ formatMoney(Math.abs(displayDebt), record.currency) }}
.record(v-else :class="{ 'record--settlement': isSettlement }")
  .record__date
    .month {{ getSingleDigitMonth(month) }}月
    .day {{ date }}
  .settlement-content {{ settlementContent }}
</template>

<script setup lang="ts">
import { computed, ref, toRefs } from 'vue'
import { getSingleDigitMonth, getDebts, DebtStatus } from '@/utils/utils'
import type { Record as RecordProps } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { useRouter } from 'vue-router'
import { localDateParts } from '@/store/personalSpending'
import { formatMoney } from '@/utils/currency'
import { roundMoney } from '@/utils/money'


const props = withDefaults(defineProps<{
  record: RecordProps
  mode?: 'ledger' | 'spending'
  share?: number
}>(), {
  mode: 'ledger',
  share: 0
})

const userId = ref(useUserDataStore().id)
// const userId = ref("kmi4kmbqwn8z46e33987ktjt")

const { value, payers, fullDate, title, id: recordId } = toRefs(props.record)
const ledgerDate = fullDate.value instanceof Date ? fullDate.value : new Date(fullDate.value)
const [ _, month, date ] = ledgerDate.toISOString().split("T")[0].split('-')
const isSettlement = ref(props.record.isSettlement)
const isSpending = computed(() => props.mode === 'spending')
const spendingParts = computed(() => localDateParts(props.record.fullDate))
const spendingMonth = computed(() => String(spendingParts.value.month))
const spendingDay = computed(() => String(spendingParts.value.day))
const formattedShare = computed(() => formatMoney(props.share ?? 0, props.record.currency))

const isPayer = ref(payers.value.id === userId.value)

const hintTitle = computed(() => isPayer.value ? DebtStatus.Receivable : DebtStatus.Payable)
const titleClass = computed(() => ({
  'title--to-pay': !isPayer.value,
  'title--to-receive': isPayer.value
}))
const payerStr = computed(() => `${payers.value.displayName} 付了 ${formatMoney(Number(value.value) || 0, props.record.currency)}`)
// 取得這筆紀錄中，目前使用者於這筆紀錄的 debt
const displayDebt = computed(() => getDebts(props.record, userId.value)[0].debt)
const settlementContent = computed(() => {
  const payer = props.record.payers[0] || props.record.payers //  TODO: 之後多於一個以上 payer 的預先接口
  const subject = props.record.participants.filter(participant => participant.id !== payer.id)[0]?.displayName || ""
  const debt = formatMoney(roundMoney(Number(props.record.value) || 0), props.record.currency)
  return `結算：${payer.displayName} 還了 ${subject} ${debt}`
})
</script>

<style lang="sass" scoped>
.record
  display: flex
  justify-content: space-between
  align-items: center
  gap: 8px
  padding: 14px 8px
  margin-bottom: 0
  border-bottom: 1px solid $color_line
  border-radius: 12px
  transition: background-color 0.16s ease
  &:hover
    background: primary-alpha(0.06)
  &__date
    flex-shrink: 0
    width: 40px
    *
      text-align: center
      color: $color_muted
    .month
      font-size: 0.75rem
      font-weight: $font_weight_medium
    .day
      font-size: 1.15rem
      font-weight: $font_weight_semibold
      color: $color_ink
  &__content
    flex-grow: 1
    min-width: 0
    padding: 0 8px
    .title
      font-size: 1rem
      font-weight: $font_weight_medium
      color: $color_ink
    .description
      margin-top: 2px
      font-size: .85rem
      color: $color_muted
      font-weight: $font_weight_regular
  &__hint
    flex-shrink: 0
    max-width: 46%
    text-align: right
    .value
      overflow-wrap: anywhere
    .title
      font-size: 0.75rem
      font-weight: $font_weight_semibold
      margin-bottom: 2px
      &--to-pay, &--to-pay + .value
        color: var(--sw-attention)
      &--to-receive,
      &--spent
        color: $color_ink
    .value
      font-size: 1.02rem
      font-weight: $font_weight_semibold
      font-variant-numeric: tabular-nums
      color: $color_ink
  
  &--settlement
    justify-content: flex-start
    .settlement-content
      display: inline-block
      max-width: calc(100% - 52px)
      padding: 2px 8px
      font-size: .9rem
      overflow-wrap: anywhere
      +status_success
    .record__date
      margin-right: 12px

a
  position: absolute
  top: 0
  left: 0
  width: 100%
  height: 100%
  z-index: 10
</style>