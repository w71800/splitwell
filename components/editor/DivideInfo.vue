<template lang="pug">
.divide_info(@click="isEditorScrolled = !isEditorScrolled")
  span 先由
  span.highlight {{ displayPayer }}
  span 支付
  br
  span.highlight {{ splitorText }}
</template>

<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'
import { storeToRefs } from 'pinia'

const editorStore = useEditorStore()
const { record } = storeToRefs(editorStore)
const { id: userId } = storeToRefs(useUserDataStore())

const displayPayer = computed(() => userId.value === record.value.payers?.id ? "你" : record.value.payers?.displayName)

const isEditorScrolled = inject('isEditorScrolled') as Ref<boolean>

const splitorText = computed(() => {
  switch (record.value.splitor) {
    case 'equal':
      return '均等分擔'
    case 'fixed':
      return '固定金額分擔'
    case 'percentage':
      return '百分比分擔'
    case 'ratio':
      return '比例分擔'
    default:
      return '均等分擔'
  }
})
</script>

<style scoped lang="sass">
.divide_info
  padding: 16px 18px
  border: 1px solid $color_line
  border-radius: 16px
  font-size: 1.02rem
  line-height: 1.6
  cursor: pointer
  text-align: center
  background: #f7faf8
  transition: border-color 0.16s ease, background-color 0.16s ease

  span
    color: $color_muted
    font-weight: $font_weight_regular

    &.highlight
      display: inline-block
      color: $color_primary
      padding: 0 4px
      font-weight: $font_weight_semibold

  &:hover
    background: #fff
    border-color: rgba($color_primary, 0.35)  

</style>