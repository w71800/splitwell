<!-- 
  @todos:
    - 目前 tags
-->

<template lang="pug">
.editor__footer
  .group-picker(ref="groupPickerRoot")
    .recommend-groups(v-if="isGroupRecommendActive")
      .recommend-item(v-for="group in recommendGroups" :key="group.id" @click="setGroup(group)")
        .avatar
          img(:src="group.avatar")
        span {{ group.name }}
    .group(:class="{ 'inactive': isGroupEmpty }" @click="isGroupRecommendActive = !isGroupRecommendActive")
      .icon
        GroupIcon
      .group_name {{ record.group?.name || '無' }}
  .tags
    .icon.tag-icon(:class="{ 'is-empty': isTagsEmpty }")
      svg(viewBox="0 0 24 24" fill="currentColor" aria-hidden="true")
        path(d="M3.2 12.1V4.6A1.4 1.4 0 0 1 4.6 3.2h7.5a1.4 1.4 0 0 1 1 .4l7.9 7.9a1.4 1.4 0 0 1 0 2l-6.4 6.4a1.4 1.4 0 0 1-2 0L3.6 13.1a1.4 1.4 0 0 1-.4-1z")
        circle(cx="8.1" cy="8.1" r="1.35" fill="#fff")
    .tag(v-for="(tag, index) in tags" :key="index")
      label #
      input(
        type="text"
        placeholder="標籤"
        :value="tag"
        :ref="(element) => setTagInput(element, index)"
        :style="{ width: (tagWidths[index] || 48) + 'px' }"
        @input="updateTag($event, index)"
        @blur="commitTags"
        @keydown.enter.prevent="commitTagInput"
      )
      button.remove(type="button" aria-label="移除標籤" @mousedown.prevent @click="removeTag(index)")
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round")
    button.add_tag(type="button" @click="addTag")
      .icon
        img(src="/icons/add.png")
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'
import { storeToRefs } from 'pinia'
import { getComplement, normalizeTags } from '@/utils/utils'
import type { Group } from '@/types/types'

const editorStore = useEditorStore()
const userDataStore = useUserDataStore()
const { id: userId, groups } = storeToRefs(userDataStore)

const { record, editorMode, isEditorShowing } = storeToRefs(editorStore)
const isGroupRecommendActive = ref(false)
const groupPickerRoot = ref<HTMLElement | null>(null)

onClickOutside(groupPickerRoot, () => {
  isGroupRecommendActive.value = false
})

watch(isEditorShowing, () => {
  isGroupRecommendActive.value = false
})
const measureSpan = ref<HTMLSpanElement | null>(null)
const tagWidths = ref<number[]>([])
const tagInputs = ref<HTMLInputElement[]>([])

const currentParticipant = computed(() => record.value.participants?.find(participant => participant.id === userId.value))
const tags = computed<string[]>(() => currentParticipant.value?.tags ?? [])
const isTagsEmpty = computed(() => tags.value.length === 0 || tags.value.every(tag => tag.trim() === ''))
const isGroupEmpty = computed(() => record.value.group?.name.trim() == "" || !record.value.group)
const recommendGroups = computed(() => {
  if (!record.value.group) return groups.value
  else return groups.value ? getComplement(groups.value, [ record.value.group ]) : []
})

const setTagInput = (element: unknown, index: number) => {
  if (element instanceof HTMLInputElement) tagInputs.value[index] = element
}

const ensureUserTags = () => {
  const participant = currentParticipant.value
  if (!participant) return null
  if (!participant.tags) participant.tags = []
  return participant.tags
}

const setAdjustWidth = (el: HTMLInputElement, index: number) => {
  if (!measureSpan.value) return

  const styles = window.getComputedStyle(el)
  Object.assign(measureSpan.value.style, {
    font: styles.font,
    fontSize: styles.fontSize,
    fontFamily: styles.fontFamily,
    fontWeight: styles.fontWeight,
    letterSpacing: styles.letterSpacing
  })

  measureSpan.value.textContent = el.value || el.placeholder
  tagWidths.value[index] = measureSpan.value.offsetWidth + 8
}

const measureAll = () => {
  tagInputs.value.forEach((input, index) => {
    if (input) setAdjustWidth(input, index)
  })
}

const updateTag = (event: Event, index: number) => {
  const list = ensureUserTags()
  const input = event.target
  if (!list || !(input instanceof HTMLInputElement)) return
  list[index] = input.value
  setAdjustWidth(input, index)
}

const commitTags = () => {
  const list = ensureUserTags()
  if (!list) return
  const cleaned = normalizeTags(list)
  list.splice(0, list.length, ...cleaned)
  tagWidths.value = tagWidths.value.slice(0, cleaned.length)
  nextTick(measureAll)
}

const commitTagInput = (event: Event) => {
  const input = event.target
  if (input instanceof HTMLInputElement) input.blur()
}

const removeTag = (index: number) => {
  const list = ensureUserTags()
  if (!list) return
  list.splice(index, 1)
  tagWidths.value.splice(index, 1)
  nextTick(measureAll)
}

const addTag = async () => {
  const list = ensureUserTags()
  if (!list) return
  const emptyIndex = list.findIndex(tag => tag.trim() === '')
  if (emptyIndex === -1) {
    list.push('')
    tagWidths.value.push(48)
  }
  await nextTick()
  const target = emptyIndex === -1 ? list.length - 1 : emptyIndex
  tagInputs.value[target]?.focus()
  const input = tagInputs.value[target]
  if (input) setAdjustWidth(input, target)
}


const setGroup = (group: Group): void => {
  const latest = groups.value?.find(item => item.id === group.id) ?? group
  record.value.group = latest
  if (editorMode.value === 'add') editorStore.applyGroupMembers(latest)
  isGroupRecommendActive.value = false
}

watch(() => record.value.id, () => nextTick(measureAll))

onMounted(() => {
  const span = document.createElement('span')
  span.style.visibility = 'hidden'
  span.style.position = 'absolute'
  span.style.whiteSpace = 'pre'
  document.body.appendChild(span)
  measureSpan.value = span
  nextTick(measureAll)
})

onUnmounted(() => {
  if (measureSpan.value) {
    document.body.removeChild(measureSpan.value)
  }
})

</script>

<style scoped lang="sass">
// bug: 以目前的狀況，發現在手機上 footer 會跑到螢幕下面，為什麼會這樣
.editor__footer
  position: absolute
  left: 0
  right: 0
  bottom: 0
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 10px 16px
  padding: 14px 20px
  border-top: 1px solid $color_line
  z-index: 999
  background-color: #fff
  >*
    display: flex
    align-items: center
    justify-content: center

  .group-picker
    display: contents
  
  .group, .tags
    margin-right: 10px
    display: flex
    align-items: center
    gap: 8px
    color: $color_dark
    font-size: 0.8rem
    font-weight: $font_weight_medium
    .icon
      +block_size(18px)
      flex-shrink: 0
      color: $color_dark
      svg
        display: block
        width: 100%
        height: 100%
    input
      font-size: 16px
      outline: none
      border: none
      color: $color_ink
      padding-left: 0px
      background: transparent
      &:focus
        box-shadow: none

  .group_name
    color: $color_ink

  .group.inactive
    color: $color_muted
    .icon,
    .group_name
      color: $color_muted

  .tags
    flex-wrap: wrap
    justify-content: flex-start
    .tag-icon.is-empty
      color: $color_muted
    .tag
      display: flex
      align-items: center
      gap: 2px
      margin-right: 4px
      padding: 4px 6px 4px 10px
      border-radius: 999px
      background: $color_brand_secondary
      border: 1px solid $color_primary
      color: $color_ink
      label
        color: $color_ink
        font-weight: $font_weight_semibold
        font-size: 16px
      input
        color: $color_ink
        min-width: 48px
        padding-right: 0
        height: 24px
        line-height: 24px
        &::placeholder
          color: $color_ink
          opacity: 1
          font-weight: $font_weight_regular
    .remove
      display: inline-flex
      align-items: center
      justify-content: center
      width: 24px
      height: 24px
      padding: 0
      border: none
      background: transparent
      color: $color_text
      cursor: pointer
      svg
        width: 12px
        height: 12px
        display: block
      &:hover
        color: $color_error
    .add_tag
      border: none
      background: transparent
      padding: 0
      cursor: pointer
      color: $color_dark
      .icon
        +block_size(16px)
        img
          +block_size(100%)
          object-fit: cover

.recommend-groups
  position: absolute
  left: 16px
  bottom: calc(100% + 8px)
  display: block
  border: 1px solid $color_line
  border-radius: 12px
  background: white
  box-shadow: $shadow_float
  overflow: hidden
  .recommend-item
    cursor: pointer
    display: flex
    align-items: center
    padding: 8px 14px
    padding-right: 28px
    gap: 8px
    color: $color_ink
    &:hover
      background: rgba($color_primary, 0.06)
  img
    +block_size(100%)
    object-fit: cover
  .avatar
    border-radius: 50%
    overflow: hidden
    +block_size(22px)


</style>