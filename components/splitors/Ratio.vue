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
          input(type='number' name='division' placeholder='1' v-model="divisions[index].value")
          label(for="division") 份
  .splitor__hinter
    .title 分擔人數 {{ activePeopleCount }} 人，共 
      span.settled {{ totalRatio }}
      span &nbsp;份
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useEditorStore } from '@/store/editor'
import { storeToRefs } from 'pinia'
import type { Division } from '@/types/types'
import { formatMoney } from '@/utils/currency'
import { splitors } from '@/utils/utils'

const editorStore = useEditorStore()
const { record, divisionsMapper } = storeToRefs(editorStore)

// NOTE: 透過 computed 去註冊 divisions，這樣 divisions 的值改變時，vue 會自動監聽到，並且更新 store 裡面的 divisionsMapper
const divisions = computed({
  get: () => divisionsMapper.value.ratio,
  set: (newDivisions) => {
    divisionsMapper.value.ratio = newDivisions
  }
})
const activePeopleCount = computed(() => divisions.value.filter((division) => division.value !== 0).length)
const totalRatio = computed(() => divisions.value.reduce((acc, curr) => acc + curr.value, 0))

const previewShares = computed(() => {
  const shares = splitors.ratio({
    ...record.value,
    value: Number(record.value.value) || 0,
    divisions: divisions.value,
    splitor: 'ratio'
  })
  return Object.fromEntries(shares.map(share => [share.id, share.shouldPay]))
})
const hinterValue = (id: string) => formatMoney(previewShares.value[id] ?? 0, record.value.currency)

watch(
  () => [ record.value.participants, record.value.value ], 
  () => {
    divisions.value = record.value.participants.map((participant): Division => ({
      ...participant,
      value: 1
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

.splitor__hinter
  padding: 20px 0
  .title
    margin-bottom: 0
    span:nth-child(1)
      font-weight: $font-weight-bold
      color: $color_ink
      &.settled
        display: inline-block
        padding: 0 6px
        +status_success

.avatar
  border-radius: 50%
  overflow: hidden
  img
    width: 100%
    height: 100%
    object-fit: contain
</style>