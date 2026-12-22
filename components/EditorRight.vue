<!-- 
-->

<template lang="pug">
.scroll-contents__right
  Topbar(:left="topbarConfig.left" :middle="topbarConfig.middle" :right="topbarConfig.right")
  .content__body(:class="{ '--has-other-participants': hasOtherParticipants }")
    .now_splitor {{ displayNowSplitor }}
    .payer-wrapper(v-if="hasOtherParticipants" ref="payerRoot")
      .payer-info
        span 由
        .payer(@click="toggleRecommendPayers")
          .avatar
            img(:src="record.payers.avatar")
          .name {{ record.payers.displayName }}
        span 支付
      .recommend-payers(v-if="isRecommendPayerActive")
        .recommend-payer(v-for="payer in recommendPayers" :key="payer.id" @click="setPayer(payer)")
          .avatar
            img(:src="payer.avatar")
          .name {{ payer.displayName }}
    .splitor-list
      button.splitor-item(
        v-for="splitor in splitorList"
        :key="splitor.name"
        type="button"
        :class="{ active: currentSplitor === splitor.name }"
        @click="changeSplitor(splitor.name)"
      )
        svg(v-if="splitor.name === 'Equal'" viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M5 9.5h14M5 14.5h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round")
        span.mark(v-else-if="splitor.name === 'Fixed'") 1.23
        svg(v-else-if="splitor.name === 'Ratio'" viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M6.5 17V12M12 17V7.5M17.5 17V10" stroke="currentColor" stroke-width="1.75" stroke-linecap="round")
        span.mark.mark--percent(v-else) %
    .splitor-component-wrapper
      Equal(v-show="currentSplitor === 'Equal'")
      Fixed(v-show="currentSplitor === 'Fixed'")
      Ratio(v-show="currentSplitor === 'Ratio'")
      Percentage(v-show="currentSplitor === 'Percentage'")
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'
import { storeToRefs } from 'pinia'
import { splitorList, getComplement as getComplementParticipant } from '@/utils/utils'
import type { Payer } from '@/types/types'
import Equal from './splitors/Equal.vue'
import Fixed from './splitors/Fixed.vue'
import Ratio from './splitors/Ratio.vue'
import Percentage from './splitors/Percentage.vue'

const splitorComponents = {
  Equal,
  Fixed,
  Ratio,
  Percentage
}

const editorStore = useEditorStore()
const { record, currentSplitor, isEditorShowing } = storeToRefs(editorStore)
const userDataStore = useUserDataStore()
const userData = userDataStore.$state

const isRecommendPayerActive = ref(false)
const payerRoot = ref<HTMLElement | null>(null)
const recommendPayers = computed(() => getComplementParticipant(record.value.participants, [ record.value.payers ]))
const hasOtherParticipants = computed(() => record.value.participants.length > 1)

onClickOutside(payerRoot, () => {
  isRecommendPayerActive.value = false
})

watch(isEditorShowing, () => {
  isRecommendPayerActive.value = false
})

const displayNowSplitor = computed(() => {
  const now = splitorList.find(splitor => splitor.name === currentSplitor.value)
  switch (now?.name) {
    case 'Equal':
      return '平均分擔'
    case 'Fixed':
      return '定值分擔'
    case 'Ratio':
      return '比例分擔'
    case 'Percentage':
      return '百分比分擔'
    default:
      return '有點出錯了'
  }
})

const changeSplitor = (splitor: string) => {
  currentSplitor.value = splitor
}

const toggleRecommendPayers = () => {
  isRecommendPayerActive.value = !isRecommendPayerActive.value
}

const setPayer = (payer: Payer) => {
  record.value.payers = { ...payer, paid: record.value.value }
  isRecommendPayerActive.value = false
}

const topbarConfig = {
  left: {
    type: 'icon',
    icon: '/icons/back.svg',
    method: 'scrollBack'
  },
  middle: '分擔方式選擇',
  right: {
    type: 'icon',
    icon: '/icons/check.svg',
    method: 'save'
  }
}
</script>

<style scoped lang="sass">
.scroll-contents__right
  height: 100%

.content__body
  display: grid
  grid-template-rows: auto auto 1fr
  height: calc(100% - 44px)
  &.--has-other-participants
    grid-template-rows: auto auto auto 1fr

.now_splitor
  padding: 22px 20px 8px
  text-align: center
  align-content: center
  font-size: 1.2rem
  color: $color_ink
  font-weight: $font_weight_semibold

.splitor-component-wrapper
  overflow-y: scroll

.splitor-list
  display: flex
  justify-content: center
  gap: 10px
  margin: 0 0 8px
  padding: 4px 20px 12px

.splitor-item
  width: 64px
  height: 48px
  padding: 0
  font-family: inherit
  display: flex
  align-items: center
  justify-content: center
  border-radius: 14px
  border: 1px solid $color_primary
  background: #f7faf8
  color: $color_dark
  cursor: pointer
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease
  svg
    +block_size(22px)
  .mark
    font-size: 0.92rem
    font-weight: $font_weight_semibold
    letter-spacing: -0.03em
    line-height: 1
  .mark--percent
    font-size: 1.15rem
    letter-spacing: 0
  &.active
    background: $color_primary
    border-color: $color_primary
    color: #fff
  &:hover:not(.active)
    border-color: rgba($color_primary, 0.4)
    color: $color_dark

</style>


<style lang="sass">
// 所有 splitor 的共用 style
#splitor
  display: flex
  flex-direction: column
  height: 100%

#splitor input[type='checkbox']
  +block_size(22px)
  border: 1.5px solid $color_muted
  background-color: #fff
  background-image: none
  flex-shrink: 0
  &:checked
    border-color: transparent
    background-color: $color_primary
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M5.5 12.4l4.2 4.2L18.6 7.6' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
    background-size: 70%
    background-repeat: no-repeat
    background-position: center

.splitor__content
  // NOTE: 為什麼這邊要 overflow-y: auto ，還有 flex-grow: 1 呢？
  flex-grow: 1
  overflow-y: auto

.splitor__hinter
  margin-top: auto
  color: $color_ink
  font-weight: $font_weight_semibold
  background-color: #fff
  padding: 14px 18px
  border-top: 1px solid $color_line
  text-align: center
  >*
    text-align: center
  .title
    font-size: 1rem
    color: $color_ink
    margin-bottom: 4px
  .subtitle
    font-size: 0.92rem
    color: $color_muted
    font-weight: $font_weight_regular
    span:nth-child(2)
      color: $color_ink
      font-weight: $font_weight_semibold
  .settled
    display: inline-block
    margin-top: 6px
    padding: 2px 8px
    +status_success
    font-weight: $font_weight_medium


.participant
  display: flex
  align-items: center
  gap: 14px
  padding: 12px 18px
  border-bottom: 1px solid $color_line
  .avatar
    +block-size(40px)
    border-radius: 50%
    overflow: hidden
    object-fit: cover
    img
      +block-size(100%)
      object-fit: cover
  .name
    margin-right: auto
    font-size: 1rem
    color: $color_ink
    font-weight: $font_weight_medium
  input
    text-align: right
    color: $color_ink
    font-variant-numeric: tabular-nums
    &::placeholder
      color: $color_text
      opacity: 1
      font-size: 0.95rem
      text-align: right
</style>

<style lang="sass" scoped>
.avatar
  +block-size(25px)
  border-radius: 50%
  overflow: hidden
  img
    +block-size(100%)
    object-fit: cover

.payer-wrapper
  width: fit-content
  margin: 0 auto 18px
  .payer-info
    display: flex
    align-items: center
    justify-content: center
    gap: 8px
  .payer
    display: flex
    align-items: center
    justify-content: space-between
    gap: 8px
    border: 1px solid $color_line
    background: #f7faf8
    border-radius: 999px
    padding: 4px 12px 4px 6px
    color: $color_ink
    cursor: pointer
    .name
      font-size: 0.9rem
      font-weight: $font_weight_medium
  span
    color: $color_dark
    font-weight: $font_weight_regular


.recommend-payers
  position: absolute
  top: calc(100% + 8px)
  border: 1px solid $color_line
  border-radius: 12px
  background-color: #fff
  box-shadow: $shadow_float
  overflow: hidden
  z-index: 20
  .recommend-payer
    display: flex
    align-items: center
    gap: 8px
    padding: 8px 16px 8px 10px
    color: $color_ink
    cursor: pointer
    &:hover
      background: rgba($color_primary, 0.06)

</style>
