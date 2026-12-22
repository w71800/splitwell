<template lang="pug">
.editor__participants(ref="participantsRoot")
  .participants-list(@click="toggleRecommendList")
    .label 和：
    .participants-items
      .participants-item(v-for="participant in record.participants" :key="participant.id") 
        .avatar
          img(:src="participant.avatar ?? '/avatars/default.png'")
        .name {{ nameOf(participant) }}
        .remove(@click.stop="removeParticipant(participant)")
          img(:src="'/icons/remove.png'")
  .recommend-participants(:class="{ 'active': isRecommendListActive }")
    .recommend-item(
      v-for="participant in recommendParticipants" 
      :key="participant.id" 
      @click="insertParticipant(participant)"
    ) 
      .avatar
        img(:src="participant.avatar ?? '/avatars/default.png'")
      span {{ nameOf(participant) }}
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import type { Participant } from '@/types/types'
import { useEditorStore } from '@/store/editor'
import { getComplement as getComplementParticipants } from '@/utils/utils'
import { useUserDataStore } from '@/store/userData'
import { deepClone } from '@/utils/clone'

const userData = useUserDataStore().$state
const editorStore = useEditorStore()

const { record, isEditorShowing } = storeToRefs(editorStore)
const isRecommendListActive = ref(false)
const participantsRoot = ref<HTMLElement | null>(null)

const recommendParticipants = computed(() => getComplementParticipants([ ...userData.friends!, userData ], record.value.participants))

const nameOf = (participant: Participant) => participant.id === userData.id ? '我' : participant.displayName

const insertParticipant = (participant: Participant) => {
  record.value.participants.push(deepClone(participant))
}

const removeParticipant = (participant: Participant) => {
  record.value.participants = record.value.participants.filter(p => p.id !== participant.id)
}

const toggleRecommendList = () => {
  isRecommendListActive.value = !isRecommendListActive.value
}

onClickOutside(participantsRoot, () => {
  isRecommendListActive.value = false
})

watch(isEditorShowing, () => {
  isRecommendListActive.value = false
})
</script>

<style scoped lang="sass">

.avatar
  +block_size(32px)
  border-radius: 50%
  overflow: hidden
  img
    width: 100%
    height: 100%
    object-fit: cover

.editor__participants
  .participants-list
    align-items: center
    display: flex
    gap: 10px
    padding: 12px 20px
    border-bottom: 1px solid $color_line
  .label
    color: $color_muted
    font-weight: $font_weight_medium
    height: 34px
    align-content: center
    flex-shrink: 0
  .participants-items
    display: flex
    align-items: center
    flex-wrap: wrap
    gap: 8px
  .participants-item
    align-items: center
    display: flex
    justify-content: space-between
    gap: 8px
    border: 1px solid $color_line
    background: #f7faf8
    border-radius: 999px
    padding: 4px 10px 4px 4px
    flex-shrink: 0
    .avatar
      +block_size(24px)
      border: none
    .name
      color: $color_ink
      font-size: .88rem
      font-weight: $font_weight_medium
    .remove
      +block_size(10px)
      cursor: pointer
      opacity: 0.45
      font-size: 0
      img
        width: 100%
        height: 100%
        object-fit: cover
  
  .recommend-participants
    max-height: 0
    opacity: 0
    position: absolute
    left: 16px
    right: 16px
    bottom: 0
    transform: translateY(100%)
    overflow: hidden
    transition: max-height .2s ease, opacity .2s ease
    background-color: #fff
    z-index: 20
    border: 1px solid transparent
    border-radius: 12px
    .recommend-item
      display: flex
      align-items: center
      gap: 10px
      padding: 10px 14px
      cursor: pointer
      &:hover
        background: rgba($color_primary, 0.06)
    .avatar
      border: none
    span
      color: $color_ink
      font-size: 0.92rem

.recommend-participants
  &.active
    max-height: 280px
    opacity: 1
    overflow: auto
    border-color: $color_line
    box-shadow: $shadow_float

</style>