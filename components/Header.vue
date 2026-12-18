<!-- 
  @todo: 
  - 修飾一下 summary 的呈現，或許可以把結構抽離出來作為一個元件
  - 撰寫 summary 的單元測試

-->

<template lang="pug">
header.header
  .header__container
    .header__hero
      img(src="/imgs/hero.png")
    .header__avatar
      .header__photo
        img(:src="entityData?.avatar ?? '/avatars/default.png'" alt="")
      button.avatar-edit(
        v-if="editable"
        type="button"
        aria-label="更換群組圖片"
        @click="pickAvatar"
      )
        svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
          path(d="M4.8 8.6h2.1l1.1-1.8h8l1.1 1.8h2.1A1.4 1.4 0 0 1 20.6 10v7.2a1.4 1.4 0 0 1-1.4 1.4H4.8a1.4 1.4 0 0 1-1.4-1.4V10a1.4 1.4 0 0 1 1.4-1.4z" stroke-linejoin="round")
          circle(cx="12" cy="13.2" r="2.7")
    input.file(
      v-if="editable"
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      @change="onFile"
    )
    h1.header__title {{ title }}
    p.avatar-error(v-if="avatarError && !cropFile") {{ avatarError }}
    .summary
      p.summary__relation(v-if="relationship")
        span.summary__status(:class="{ isSettled: relationship.settled }") {{ relationship.text }}
        span.summary__value(v-if="relationship.amount !== null") {{ relationship.amount }} 元
      ul.summary__list(v-else)
        li.summary__item(
          v-for="item in summary" 
          :key="item.displayName"
        )
          span.summary__label {{ displayLabel(item) }}
          span.summary__status(:class="statusClass(item)") {{ `${item.status} ` }} 
          span.summary__value {{ Math.abs(item.value) }} 元
  AvatarCropper(
    v-if="cropFile"
    :file="cropFile"
    :saving="savingAvatar"
    :error="avatarError"
    @cancel="closeCrop"
    @confirm="saveAvatar"
  )
</template>
  
<script setup lang="ts">
import { computed } from 'vue'
import type { Summary } from '@/types/types'
import { DebtStatus } from '@/utils/utils'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { useRoute } from 'vue-router'
import { updateGroupAvatar } from '@/utils/api'
import AvatarCropper from '@/components/AvatarCropper.vue'

const userDataStore = useUserDataStore()
const { id: userId } = userDataStore
const { id: paramsId } = useRoute().params

const props = defineProps<{
  title: string
  summary?: Summary[]
  relationship?: {
    text: string
    amount: string | null
    settled: boolean
  }
  editable?: boolean
}>()

const { editable = false } = props
const fileInput = ref<HTMLInputElement | null>(null)
const cropFile = ref<File | null>(null)
const savingAvatar = ref(false)
const avatarError = ref('')

const entityData = computed(() => {
  const id = paramsId as string
  return userDataStore.getFriendById(id) ?? userDataStore.getGroupById(id)
})

const pickAvatar = () => fileInput.value?.click()

const onFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    avatarError.value = '請選擇圖片'
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    avatarError.value = '圖片請小於 8MB'
    return
  }
  avatarError.value = ''
  cropFile.value = file
}

const closeCrop = () => {
  if (savingAvatar.value) return
  cropFile.value = null
  avatarError.value = ''
}

const saveAvatar = async (avatar: string) => {
  savingAvatar.value = true
  avatarError.value = ''
  try {
    await updateGroupAvatar(paramsId as string, avatar)
    await userDataStore.loadUserData()
    cropFile.value = null
    await useRecordsStore().loadRecords().catch(() => {})
  } catch (error) {
    avatarError.value = error instanceof Error ? error.message : '無法儲存群組圖片'
  } finally {
    savingAvatar.value = false
  }
}

const displayLabel = computed(() => {
  return (item: Summary['partial'][number]) => `${item.id === userId ? '我' : item.displayName}：`
})

const statusClass = computed(() => {
  return (item: Summary['partial'][number]) => {
    if (item.status === DebtStatus.Receivable) return 'isPayer'
    if (item.status === DebtStatus.Settled) return 'isSettled'
    return ''
  }
})
</script>

<style lang="sass" scoped>
// @keyframes parallax-avatar
//   from
//     transform: translateY(0px)
//     box-shadow: 2px 2px 2px 0 rgba(0, 0, 0, .5)
//   to
//     transform: translateY(-50px)
//     box-shadow: 6px 6px 5px 0 rgba(0, 0, 0, .5)

// @keyframes parallax-hero
//   from
//     transform: translateY(0px)
//   to
//     transform: translateY(20px)
  
.header
  margin-bottom: 8px
  &__title
    padding: 0 20px
    font-size: 1.6rem
    font-weight: $font_weight_bold
    letter-spacing: 0.01em
    color: $color_ink
  &__hero
    +block_size(100%, 200px)
    background-color: $color_primary
    margin-bottom: 64px
    overflow: hidden
    animation: parallax-hero linear 1s
    animation-timeline: scroll()
    opacity: 0.92
    &::after
      content: ""
      position: absolute
      left: 0
      right: 0
      bottom: 0
      height: 56px
      background: linear-gradient(transparent, rgba(#fff, 0.72))
    img
      +img_fullwidth
  &__avatar
    --size: 96px
    +block_size(var(--size))
    position: absolute
    left: 20px
    top: calc(200px - 48px)
    animation: parallax-avatar linear 1s
    animation-timeline: scroll()
  &__photo
    +block_size(100%)
    border-radius: 50%
    border: 4px solid #fff
    box-shadow: 0 0 0 3px rgba($color_primary, 0.9), 0 10px 24px rgba(40, 61, 54, 0.16)
    background-color: white
    overflow: hidden
    img
      border-radius: 50%
      +img_fullwidth(100%)

.avatar-edit
  position: absolute
  right: -4px
  bottom: -4px
  z-index: 1
  display: flex
  align-items: center
  justify-content: center
  width: 32px
  height: 32px
  padding: 0
  border: 1px solid $color_line
  border-radius: 50%
  background: #fff
  color: $color_muted
  box-shadow: 0 1px 2px rgba(40, 61, 54, 0.06)
  cursor: pointer
  svg
    display: block
    width: 16px
    height: 16px

.file
  display: none

.avatar-error
  margin: 8px 20px 0
  padding: 8px 12px
  font-size: 0.85rem
  +status_error
  
.summary
  margin: 14px 20px 0
  padding: 14px 16px
  font-size: 14px
  color: $color_dark
  background: #f7faf8
  border: 1px solid $color_line
  border-radius: 16px
  &__relation
    display: flex
    align-items: baseline
    gap: 4px
    margin: 0
  &__list
    margin: 0
    padding: 0
  &__item
    list-style: none
    display: flex
    align-items: baseline
    gap: 4px
    margin-bottom: 8px
    &:last-child
      margin-bottom: 0
  &__label
    font-weight: $font_weight_semibold
    color: $color_ink
  &__status
    font-weight: $font_weight_semibold
    &.isPayer,
    &:not(.isPayer)
      color: $color_ink
    &.isSettled
      +status_success
      padding: 1px 8px
  &__value
    margin-left: auto
    font-weight: $font_weight_semibold
    font-variant-numeric: tabular-nums
    color: $color_ink
</style>