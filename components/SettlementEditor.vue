<template lang="pug">
.settlement-editor(@click.self="toggleSettlementEditor")
  .panel
    .panel__bar
      button.icon-button(type="button" aria-label="關閉" @click="toggleSettlementEditor")
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round")
      h2 結算設定
      button.icon-button(type="button" aria-label="確定" @click="handleClick")
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M5.5 12.4l4.2 4.2L18.6 7.6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round")
    .settlements
      .settlement(v-for="(settlement, index) in settlements" :key="index")
        .participants
          span.person(:class="{ 'is-user': isUser(settlement.debtor.id) }") {{ isUser(settlement.debtor.id) ? '我' : settlement.debtor.displayName }}
          svg.arrow(viewBox="0 0 24 24" fill="none" aria-hidden="true")
            path(d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round")
          span.person(:class="{ 'is-user': isUser(settlement.creditor.id) }") {{ isUser(settlement.creditor.id) ? '我' : settlement.creditor.displayName }}
        .amount
          input(
            type="number"
            :value="Math.abs(settlements[index].value)"
            @input="settlements[index].value = Math.abs(Number($event.target.value))"
          )
          .currency-switch(v-if="currencyOptions(settlement).length > 1")
            button.currency-option(
              v-for="currency in currencyOptions(settlement)"
              :key="currency"
              type="button"
              :class="{ active: currency === settlement.currency }"
              @click="switchCurrency(index, currency)"
            ) {{ currency }}
          span.currency(v-else) {{ settlement.currency }}
</template>

<script setup lang="ts">
import { useSettlementsStore, transformSettlement } from '@/store/settlements'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records';
import { postRecord } from '@/utils/api';
import { celebrateSettlement } from '@/composables/season'
import { useToast } from '@/utils/composable'
import useLoading from '@/composables/loading'
import { roundMoney } from '@/utils/money'
import { getSettlementError } from '@/utils/utils'
import { unsettledBalances } from '@/store/settlements'
import type { SettlementDraft } from '@/store/settlements'

const settlementsStore = useSettlementsStore()
const { settlements } = storeToRefs(settlementsStore)
const { toggleSettlementEditor } = settlementsStore
const recordStore = useRecordsStore()
const { addRecord } = recordStore

const withLoading = useLoading()
const showToast = useToast()

const userDataStore = useUserDataStore()

const isUser = (id: string) => {
  return id === userDataStore.id
}

const currencyOptions = (settlement: SettlementDraft) => {
  return unsettledBalances(settlement.balances ?? []).map(item => item.currency)
}

const switchCurrency = (index: number, currency: string) => {
  settlementsStore.switchSettlementCurrency(index, currency, userDataStore.id)
}

const handleClick = async () => {
  const settlementError = settlements.value
    .map(settlement => getSettlementError(settlement.value))
    .find(Boolean)
  if (settlementError) {
    showToast('warning', settlementError)
    return
  }
  const records = settlements.value.map(settlement => transformSettlement({
    ...settlement,
    value: roundMoney(settlement.value)
  }))
  try {
    await withLoading(async () => {
      await Promise.all(records.map( async record => {
        try {
          const created = await postRecord(record)
          await addRecord({ ...record, id: created.id, createdAt: created.createdAt })
        } catch(error) {
          throw new Error(`error: ${error} 處理時發生問題`)
        }
      }))
      toggleSettlementEditor()
    })
  } catch(error) {
    console.log(error);
    showToast('error', '部分結算可能未完成，請核對帳目')
    return
  }
  showToast('success', '已完成結算')
  if (records.length) celebrateSettlement()
}

// const displayName = (settlement: Settlement) => {
//   return isUser(settlement.debtor.id) ? '我' : settlement.debtor.displayName
// }
</script>

<style scoped lang="sass">
.settlement-editor
  position: fixed
  inset: 0
  z-index: 1000
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background: rgba(18, 28, 24, 0.48)
  backdrop-filter: blur(8px)
  -webkit-backdrop-filter: blur(8px)

.panel
  width: min(520px, 100%)
  max-height: min(640px, calc(100vh - 48px))
  overflow: auto
  background: #fff
  border-radius: 22px
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.28)
  padding: 8px 20px 24px

.panel__bar
  display: flex
  align-items: center
  justify-content: space-between
  min-height: 48px
  margin-bottom: 8px
  h2
    font-size: 1.05rem
    font-weight: $font_weight_semibold
    color: $color_ink

.icon-button
  width: 32px
  height: 32px
  display: flex
  align-items: center
  justify-content: center
  border: none
  background: transparent
  color: $color_dark
  cursor: pointer
  svg
    width: 22px
    height: 22px

.settlement
  display: flex
  align-items: center
  justify-content: space-between
  flex-wrap: wrap
  gap: 12px 16px
  padding: 14px 0
  border-bottom: 1px solid $color_line
  &:last-child
    border-bottom: none

.participants
  display: flex
  align-items: center
  gap: 8px
  min-width: 0
  .person
    color: $color_ink
    font-weight: $font_weight_medium
    &.is-user
      color: $color_dark
      font-weight: $font_weight_semibold

.arrow
  width: 18px
  height: 18px
  flex-shrink: 0
  color: $color_muted

.amount
  display: flex
  align-items: center
  justify-content: flex-end
  flex-wrap: wrap
  gap: 10px
  margin-left: auto
  input
    width: 88px
    padding: 6px 0
    border-bottom: 1px solid $color_line
    color: $color_ink
    font-size: 1.05rem
    font-weight: $font_weight_semibold
    text-align: right
    &:focus
      box-shadow: none
      border-bottom-color: $color_primary
  .currency
    color: $color_muted
    font-size: 0.95rem
    font-weight: $font_weight_medium

.currency-switch
  display: flex
  flex-wrap: wrap
  gap: 6px

.currency-option
  padding: 4px 8px
  border: 1px solid $color_line
  border-radius: 999px
  background: #fff
  color: $color_muted
  font-size: 0.82rem
  font-weight: $font_weight_semibold
  cursor: pointer
  &.active
    border-color: $color_primary
    background: $color_soft
    color: $color_ink
</style>
