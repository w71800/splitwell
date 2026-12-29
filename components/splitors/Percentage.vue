<template lang="pug">
#splitor
  .splitor__content
    .participants
      .participant(v-for="(division, index) in divisions" :key="division.id")
        .avatar
          img(:src="division.avatar ? division.avatar : '/avatars/default.png'")
        .name {{ division.displayName }}
          .value-hinter {{ hinterValue(division.id) }}
        .input_wrapper
          input(type='number' name='participant' v-model="divisions[index].value")
          label(for="participant") %
  .splitor__hinter
    .title 
      span 已分配 
      span {{ tempTotalValue }}%
    .subtitle(v-if="!settled") 
      span 還剩 
      span {{ remainingValue }}% 
      span 未分配
    .settled(v-else) 全部分配完了！
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useEditorStore } from '@/store/editor'
import { storeToRefs } from 'pinia'
import type { DivisionDraft } from '@/types/types'
import { formatMoney } from '@/utils/currency'
import { coerceDivisionAmount } from '@/utils/money'
import { splitors } from '@/utils/utils'

const editorStore = useEditorStore()
const { record, divisionsMapper } = storeToRefs(editorStore)
const totalValue = ref(record.value.value)

const divisions = computed({
  get: () => divisionsMapper.value.percentage,
  set: (newDivisions) => {
    divisionsMapper.value.percentage = newDivisions
  }
})
const tempTotalValue = computed(() => divisions.value.reduce((acc, curr) => acc + coerceDivisionAmount(curr.value), 0))
const remainingValue = computed(() => 100 - tempTotalValue.value)
const settled = computed(() => remainingValue.value === 0)

const previewShares = computed(() => {
  const shares = splitors.percentage({
    ...record.value,
    value: Number(record.value.value) || 0,
    divisions: divisions.value.map(division => ({
      ...division,
      value: coerceDivisionAmount(division.value)
    })),
    splitor: 'percentage'
  })
  return Object.fromEntries(shares.map(share => [share.id, share.shouldPay]))
})
const hinterValue = (id: string) => formatMoney(previewShares.value[id] ?? 0, record.value.currency)

watch(
  () => [ record.value.participants, record.value.value ], 
  () => {
    divisions.value = record.value.participants.map((participant): DivisionDraft => ({
      ...participant,
      value: ''
    }))
  },
  { deep: true }
)
</script>

<style scoped lang="sass">
.value-hinter
  position: absolute
  bottom: 0
  transform: translateY(100%)
  font-size: 12px
  color: $color_muted
  font-weight: $font-weight-regular

.subtitle
  span:nth-child(2)
    color: $color_ink

.splitor__hinter
  text-align: center

.settled
  display: inline-block
  margin-top: 6px
  padding: 2px 8px
  +status_success

.avatar
  border-radius: 50%
  overflow: hidden
  img
    width: 100%
    height: 100%
    object-fit: contain
</style>