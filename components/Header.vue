<!-- 
  @todo: 
  - 修飾一下 summary 的呈現，或許可以把結構抽離出來作為一個元件
  - 撰寫 summary 的單元測試

-->

<template lang="pug">
header.header
  .header__container
    .header__hero(
      ref="hero"
      :class="{ editing: coverEditing, grabbing: coverDragging }"
      @pointerdown="onCoverPointerDown"
      @pointermove="onCoverPointerMove"
      @pointerup="endCoverDrag"
      @pointercancel="endCoverDrag"
    )
      img(
        ref="coverImage"
        :src="coverSrc"
        alt=""
        draggable="false"
        :style="{ objectPosition: `${displayCoverX}% ${displayCoverY}%` }"
        @load="onCoverLoad"
      )
      .cover-actions(v-if="editable" @pointerdown.stop)
        template(v-if="coverEditing")
          button.cover-button.ghost(type="button" :disabled="savingCover" @click="cancelCover") 取消
          button.cover-button(type="button" :disabled="savingCover" @click="saveCover") 完成
        template(v-else)
          button.cover-button.ghost(
            v-if="groupData?.cover"
            type="button"
            @click="startCoverReposition"
          ) 調整位置
          button.cover-button(type="button" @click="pickCover") 更換封面
      p.cover-hint(v-if="coverEditing") 拖曳調整位置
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
    input.file(
      v-if="editable"
      ref="coverInput"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      @change="onCoverFile"
    )
    .name-line(v-if="editable")
      .name-anchor(:class="{ editing: editingName }")
        h1.header__title(v-if="!editingName") {{ title }}
        input.field(
          v-else
          ref="nameInput"
          v-model="nameDraft"
          type="text"
          maxlength="40"
          aria-label="群組名稱"
          @keydown.enter.prevent="saveName"
          @keydown.esc.prevent="cancelName"
        )
        .name-actions
          button.icon-button(
            type="button"
            :class="{ save: editingName }"
            :aria-label="editingName ? '儲存名稱' : '修改名稱'"
            :disabled="savingName"
            @click="editingName ? saveName() : startName()"
          )
            svg(v-if="editingName" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M5.5 12.4l4.2 4.2L18.6 7.6" stroke-linecap="round" stroke-linejoin="round")
            svg(v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M4 16.6V20h3.4L19 8.4 15.6 5 4 16.6z" stroke-linejoin="round")
              path(d="M13.6 7l3.4 3.4")
          button.icon-button(
            v-if="editingName"
            type="button"
            aria-label="取消"
            :disabled="savingName"
            @click="cancelName"
          )
            svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M7 7l10 10M17 7L7 17" stroke-linecap="round")
    h1.header__title(v-else) {{ title }}
    p.form-error(v-if="nameError") {{ nameError }}
    p.form-error(v-if="avatarError && !cropFile") {{ avatarError }}
    p.form-error(v-if="coverError") {{ coverError }}
    .summary-row(v-if="relationship || summary?.length || $slots['summary-action']")
      .summary(v-if="relationship || summary?.length")
        template(v-if="relationship")
          p.summary__relation(
            v-for="(line, index) in relationshipLines"
            :key="`${line.text}-${index}`"
            :class="{ isPayable: line.payable }"
          )
            span.summary__status(:class="{ isSettled: relationship.settled }") {{ line.text }}
            span.summary__value(v-if="line.amountText") {{ line.amountText }}
        ul.summary__list(v-else)
          li.summary__item(
            v-for="item in summary" 
            :key="item.id"
          )
            span.summary__label {{ displayLabel(item) }}
            template(v-if="item.status === '無欠款' || directedOf(item).settled")
              span.summary__status.isSettled 無欠款
            template(v-else-if="directedOf(item).receivableText && directedOf(item).payableText")
              .summary__split
                span.summary__status.isPayer 應收 {{ directedOf(item).receivableText }}
                span.summary__status.isPayable 應付 {{ directedOf(item).payableText }}
            template(v-else)
              span.summary__status(:class="statusClass(item)") {{ `${item.status} ` }} 
              span.summary__value(:class="{ isPayable: item.status === DebtStatus.Payable }") {{ directedOf(item).receivableText || directedOf(item).payableText }}
      .summary-row__action(v-if="$slots['summary-action']")
        slot(name="summary-action")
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
import type { Group, SummaryItem } from '@/types/types'
import { DebtStatus, type FriendRelationshipLine } from '@/utils/utils'
import { formatDirectedBalances, formatMoney } from '@/utils/currency'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { useRoute } from 'vue-router'
import { updateGroup, updateGroupAvatar } from '@/utils/api'
import { compressCoverImage, coverDisplaySize, dragCoverPosition } from '@/utils/coverPosition'
import AvatarCropper from '@/components/AvatarCropper.vue'

const userDataStore = useUserDataStore()
const { id: userId } = userDataStore
const { id: paramsId } = useRoute().params

const props = defineProps<{
  title: string
  summary?: SummaryItem[]
  relationship?: {
    text: string
    amount: number | null
    amountText?: string | null
    settled: boolean
    lines?: FriendRelationshipLine[]
  }
  editable?: boolean
}>()

const { editable = false } = props
const fileInput = ref<HTMLInputElement | null>(null)
const coverInput = ref<HTMLInputElement | null>(null)
const cropFile = ref<File | null>(null)
const savingAvatar = ref(false)
const avatarError = ref('')
const editingName = ref(false)
const nameDraft = ref('')
const nameInput = ref<HTMLInputElement | null>(null)
const savingName = ref(false)
const nameError = ref('')
const hero = ref<HTMLElement | null>(null)
const coverImage = ref<HTMLImageElement | null>(null)
const coverEditing = ref(false)
const coverDragging = ref(false)
const savingCover = ref(false)
const coverError = ref('')
const coverDraft = ref<string | null>(null)
const coverDraftX = ref(50)
const coverDraftY = ref(50)
const coverNatural = reactive({ width: 0, height: 0 })
const coverDrag = { x: 0, y: 0, startX: 50, startY: 50 }

const entityData = computed(() => {
  const id = paramsId as string
  return userDataStore.getFriendById(id) ?? userDataStore.getGroupById(id)
})

const groupData = computed(() => userDataStore.getGroupById(paramsId as string) as Group | null)

const coverSrc = computed(() => coverDraft.value || groupData.value?.cover || '/imgs/hero.png')
const displayCoverX = computed(() => coverEditing.value ? coverDraftX.value : (groupData.value?.coverX ?? 50))
const displayCoverY = computed(() => coverEditing.value ? coverDraftY.value : (groupData.value?.coverY ?? 50))

const refreshAfterGroupChange = async () => {
  await userDataStore.loadUserData()
  await useRecordsStore().loadRecords().catch(() => {})
}

const startName = async () => {
  nameDraft.value = props.title
  nameError.value = ''
  editingName.value = true
  await nextTick()
  nameInput.value?.focus()
  nameInput.value?.select()
}

const cancelName = () => {
  if (savingName.value) return
  editingName.value = false
  nameError.value = ''
}

const saveName = async () => {
  const name = nameDraft.value.trim()
  if (!name) {
    nameError.value = '請輸入群組名稱'
    return
  }
  if (name.length > 40) {
    nameError.value = '群組名稱不能超過 40 個字'
    return
  }
  savingName.value = true
  nameError.value = ''
  try {
    await updateGroup(paramsId as string, { name })
    await refreshAfterGroupChange()
    editingName.value = false
  } catch (error) {
    nameError.value = error instanceof Error ? error.message : '無法儲存名稱'
  } finally {
    savingName.value = false
  }
}

const pickAvatar = () => fileInput.value?.click()
const pickCover = () => coverInput.value?.click()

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
    await refreshAfterGroupChange()
    cropFile.value = null
  } catch (error) {
    avatarError.value = error instanceof Error ? error.message : '無法儲存群組圖片'
  } finally {
    savingAvatar.value = false
  }
}

const onCoverFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    coverError.value = '請選擇圖片'
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    coverError.value = '圖片請小於 8MB'
    return
  }
  coverError.value = ''
  try {
    coverDraft.value = await compressCoverImage(file)
    coverDraftX.value = 50
    coverDraftY.value = 50
    coverEditing.value = true
  } catch (error) {
    coverError.value = error instanceof Error ? error.message : '無法讀取這張圖片'
  }
}

const startCoverReposition = () => {
  if (!groupData.value?.cover) return
  coverDraft.value = groupData.value.cover
  coverDraftX.value = groupData.value.coverX ?? 50
  coverDraftY.value = groupData.value.coverY ?? 50
  coverError.value = ''
  coverEditing.value = true
}

const cancelCover = () => {
  if (savingCover.value) return
  coverEditing.value = false
  coverDragging.value = false
  coverDraft.value = null
  coverError.value = ''
}

const saveCover = async () => {
  if (!coverDraft.value) return
  savingCover.value = true
  coverError.value = ''
  try {
    await updateGroup(paramsId as string, {
      cover: coverDraft.value,
      coverX: coverDraftX.value,
      coverY: coverDraftY.value
    })
    await refreshAfterGroupChange()
    coverEditing.value = false
    coverDraft.value = null
  } catch (error) {
    coverError.value = error instanceof Error ? error.message : '無法儲存封面'
  } finally {
    savingCover.value = false
  }
}

const onCoverLoad = () => {
  const image = coverImage.value
  if (!image) return
  coverNatural.width = image.naturalWidth
  coverNatural.height = image.naturalHeight
}

const onCoverPointerDown = (event: PointerEvent) => {
  if (!coverEditing.value || !coverNatural.width) return
  coverDragging.value = true
  coverDrag.x = event.clientX
  coverDrag.y = event.clientY
  coverDrag.startX = coverDraftX.value
  coverDrag.startY = coverDraftY.value
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

const onCoverPointerMove = (event: PointerEvent) => {
  if (!coverDragging.value || !hero.value) return
  const rect = hero.value.getBoundingClientRect()
  const displayed = coverDisplaySize(coverNatural.width, coverNatural.height, {
    width: rect.width,
    height: rect.height
  })
  const next = dragCoverPosition({
    startX: coverDrag.startX,
    startY: coverDrag.startY,
    deltaX: event.clientX - coverDrag.x,
    deltaY: event.clientY - coverDrag.y,
    displayedWidth: displayed.width,
    displayedHeight: displayed.height,
    viewportWidth: rect.width,
    viewportHeight: rect.height
  })
  coverDraftX.value = next.x
  coverDraftY.value = next.y
}

const endCoverDrag = () => {
  coverDragging.value = false
}

const displayLabel = computed(() => {
  return (item: SummaryItem) => `${item.id === userId ? '我' : item.displayName}：`
})

const statusClass = computed(() => {
  return (item: SummaryItem) => {
    if (item.status === DebtStatus.Receivable) return 'isPayer'
    if (item.status === DebtStatus.Payable) return 'isPayable'
    if (item.status === DebtStatus.Settled) return 'isSettled'
    return ''
  }
})

const directedOf = (item: SummaryItem) => formatDirectedBalances(item.balances ?? [])

const relationshipLines = computed<FriendRelationshipLine[]>(() => {
  const relationship = props.relationship
  if (!relationship) return []
  if (relationship.lines?.length) return relationship.lines
  return [{
    text: relationship.text,
    payable: !relationship.settled && relationship.text.startsWith(`你${DebtStatus.Payable}`),
    amountText: relationship.settled
      ? ''
      : (relationship.amountText || (relationship.amount !== null ? formatMoney(relationship.amount, 'TWD') : ''))
  }]
})
</script>

<style lang="sass" scoped>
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
    position: relative
    background-color: $color_primary
    margin-bottom: 64px
    overflow: hidden
    animation: parallax-hero linear 1s
    animation-timeline: scroll()
    opacity: 0.92
    touch-action: none
    &::after
      content: ""
      position: absolute
      left: 0
      right: 0
      bottom: 0
      height: 56px
      background: linear-gradient(transparent, rgba(#fff, 0.72))
      pointer-events: none
    img
      +img_fullwidth
      user-select: none
      pointer-events: none
    &.editing
      animation: none
      opacity: 1
      cursor: grab
    &.grabbing
      cursor: grabbing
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
    box-shadow: 0 0 0 3px primary-alpha(0.9), 0 10px 24px rgba(40, 61, 54, 0.16)
    background-color: white
    overflow: hidden
    img
      border-radius: 50%
      +img_fullwidth(100%)

.cover-actions
  position: absolute
  right: 12px
  bottom: 12px
  z-index: 2
  display: flex
  gap: 8px

.cover-button
  padding: 6px 12px
  border: none
  border-radius: 999px
  font-size: 0.82rem
  font-weight: $font_weight_semibold
  cursor: pointer
  +press_primary
  &.ghost,
  &.ghost:disabled
    background: rgba(#fff, 0.94)
    color: $color_ink
    border: 1px solid $color_line
  &.ghost:hover:not(:disabled),
  &.ghost:active:not(:disabled)
    background: #fff

.cover-hint
  position: absolute
  left: 12px
  bottom: 14px
  z-index: 2
  margin: 0
  padding: 4px 10px
  border-radius: 999px
  background: rgba(18, 28, 24, 0.56)
  color: #fff
  font-size: 0.78rem
  pointer-events: none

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

.name-line
  display: flex
  padding: 0 20px

.name-anchor
  position: relative
  display: inline-flex
  align-items: center
  max-width: calc(100% - 84px)
  &.editing
    width: min(100%, 280px)
  .header__title
    padding: 0

.name-actions
  position: absolute
  top: 50%
  left: calc(100% + 8px)
  transform: translateY(-50%)
  display: flex
  gap: 6px

.icon-button
  display: flex
  align-items: center
  justify-content: center
  flex-shrink: 0
  width: 32px
  height: 32px
  padding: 0
  line-height: 0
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
  &:disabled
    background: $color_soft
    color: $color_ink
    opacity: 1
    cursor: default
  &.save
    background: $color_primary
    border-color: transparent
    color: #fff
    &:hover:not(:disabled)
      background: $color_dark
    &:active:not(:disabled)
      background: $color_action_pressed
    &:disabled
      background: $color_soft
      color: $color_ink

.field
  display: block
  width: 100%
  padding: 0
  border: none
  border-bottom: 1px solid $color_line
  background: transparent
  color: $color_ink
  font-size: 1.6rem
  font-weight: $font_weight_bold
  line-height: 1.2

.form-error
  margin: 8px 20px 0
  padding: 8px 12px
  font-size: 0.85rem
  +status_error
  
.summary-row
  display: flex
  align-items: center
  gap: 10px
  margin: 14px 20px 0
  &__action
    flex-shrink: 0
    white-space: nowrap

.summary
  flex: 1
  min-width: 0
  padding: 14px 16px
  font-size: 14px
  color: $color_dark
  background: #f7faf8
  border: 1px solid $color_line
  border-radius: 16px
  &__relation
    display: flex
    align-items: baseline
    flex-wrap: wrap
    gap: 4px 8px
    margin: 0 0 8px
    &:last-child
      margin-bottom: 0
  &__list
    margin: 0
    padding: 0
  &__item
    list-style: none
    display: flex
    align-items: baseline
    flex-wrap: wrap
    gap: 4px 8px
    margin-bottom: 8px
    &:last-child
      margin-bottom: 0
  &__label
    font-weight: $font_weight_semibold
    color: $color_ink
  &__status
    font-weight: $font_weight_semibold
    overflow-wrap: anywhere
    &.isPayer,
    &:not(.isPayer)
      color: $color_ink
    &.isSettled
      +status_success
      padding: 1px 8px
  &__split
    display: flex
    flex-direction: column
    gap: 4px
    min-width: 0
    flex: 1
  &__value
    margin-left: auto
    font-weight: $font_weight_semibold
    font-variant-numeric: tabular-nums
    color: $color_ink
    text-align: right
    overflow-wrap: anywhere
    max-width: 100%
  &__relation.isPayable &__status,
  &__relation.isPayable &__value,
  &__status.isPayable,
  &__value.isPayable
    color: var(--sw-attention)
</style>
