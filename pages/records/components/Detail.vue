<!-- 
  @TODO: 
  - 有沒有更好整合性寫法，可以將兩者整合在一起？（使用 v-if 有點浪費效能）
-->

<template lang="pug">
.detail(:class="isPayer ? 'detail--payer' : 'detail--debtor'")
  .avatar
    img(:src="avatarSrc")
  .copy
    .name {{ displayName }}
    .meta {{ metaText }}
  .amount(:class="{ 'amount--owe': owes }") {{ amountText }}
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Debt, Payer } from '@/types/types'
import { formatMoney } from '@/utils/currency'

const props = defineProps<{
  isPayer?: boolean
  debt?: Debt
  payer?: Payer
  currency?: string
}>()

const avatarSrc = computed(() => {
  const src = props.isPayer ? props.payer?.avatar : props.debt?.avatar
  return src || '/avatars/default.png'
})

const displayName = computed(() => {
  return props.isPayer ? props.payer?.displayName : props.debt?.displayName
})

const metaText = computed(() => {
  if (props.isPayer) return '先付了'
  if (!props.debt) return ''
  return props.debt.id === props.debt.creditor.id ? '應負擔' : '欠款'
})

const owes = computed(() => {
  if (props.isPayer || !props.debt) return false
  return props.debt.id !== props.debt.creditor.id
})

const amountText = computed(() => {
  const value = props.isPayer ? props.payer?.paid : props.debt?.shouldPay
  return formatMoney(Math.abs(value || 0), props.currency ?? props.debt?.currency)
})
</script>

<style lang="sass" scoped>
.detail
  display: flex
  align-items: center
  gap: 12px
  padding: 12px 2px
  & + &
    border-top: 1px solid $color_line

.avatar
  +block_size(40px)
  border-radius: 50%
  overflow: hidden
  flex-shrink: 0
  background: #fff
  img
    width: 100%
    height: 100%
    object-fit: cover

.copy
  flex: 1
  min-width: 0
  .name
    color: $color_ink
    font-size: 0.98rem
    font-weight: $font_weight_medium
  .meta
    margin-top: 2px
    color: $color_dark
    font-size: 0.78rem

.amount
  flex-shrink: 0
  max-width: 46%
  font-size: 1rem
  font-weight: $font_weight_semibold
  font-variant-numeric: tabular-nums
  color: $color_ink
  text-align: right
  overflow-wrap: anywhere
  &--owe
    color: $color_ink

.detail--payer
  .amount
    color: $color_ink

.detail--debtor
  padding-left: 14px
  .avatar
    +block_size(32px)
</style>
