<!-- 
  @todo:
  - 每個人專屬的標籤，所以在 Record 的參與者中，要存放各自的標籤值
-->

<template lang="pug">
.search-input(:class="{ 'is-expanded': expanded }")
  .search-bar(ref="searchBar" :class="{ open: expanded }")
    input(
      ref="searchField"
      type="text"
      placeholder="搜尋帳目"
      enterkeyhint="search"
      autocomplete="off"
      :tabindex="expanded ? 0 : -1"
      :aria-hidden="expanded ? undefined : 'true'"
      v-model="searchTextModel"
      @keydown.esc.prevent="collapse"
    )
    button.close(
      type="button"
      aria-label="關閉搜尋"
      :tabindex="expanded ? 0 : -1"
      @click="collapse"
    )
      UiIcon(name="close")
  .toolbar(v-if="!expanded || tags.length")
    .tags(v-if="tags.length")
      .tags__hint 標籤：
      .tags__wrapper
        .tag(
          v-for="tag in tags"
          :key="tag.name"
          :class="{ active: tag.isActive }"
          @click="toggleTag(tag)"
        ) {{ tag.name }}
    button.search-toggle(
      v-if="!expanded"
      type="button"
      aria-label="搜尋帳目"
      aria-expanded="false"
      @click="expand"
    )
      UiIcon(name="search")
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { getTags } from '@/utils/utils'
import UiIcon from '@/components/UiIcon.vue'

interface Tag {
  name: string
  isActive: boolean
}

const searchTextModel = defineModel<string>('searchText')
const activeTagsModel = defineModel<string[]>('activeTags')

const { records } = storeToRefs(useRecordsStore())
const { id: userId } = storeToRefs(useUserDataStore())
const activeNames = ref<string[]>([ ...(activeTagsModel.value ?? []) ])
const searchBar = ref<HTMLElement | null>(null)
const searchField = ref<HTMLInputElement | null>(null)
const expanded = ref(Boolean(searchTextModel.value?.trim()))

const sameTag = (left: string, right: string) => left.trim().toLowerCase() === right.trim().toLowerCase()

const availableTags = computed(() => getTags(records.value, userId.value))
const tags = computed<Tag[]>(() => availableTags.value.map(name => ({
  name,
  isActive: activeNames.value.some(active => sameTag(active, name))
})))

watch(availableTags, (available) => {
  const next = activeNames.value.filter(name => available.some(tag => sameTag(tag, name)))
  if (next.length === activeNames.value.length) return
  activeNames.value = next
  activeTagsModel.value = [ ...next ]
})

watch(activeTagsModel, (next) => {
  const incoming = next ?? []
  if (
    incoming.length === activeNames.value.length
    && incoming.every((name, index) => sameTag(name, activeNames.value[index] ?? ''))
  ) return
  activeNames.value = [ ...incoming ]
})

watch(searchTextModel, (value) => {
  if (value?.trim()) expanded.value = true
})

const focusSearch = () => {
  searchField.value?.focus({ preventScroll: true })
}

const expand = () => {
  expanded.value = true
  // iOS 只在使用者手勢的同步呼叫裡叫出鍵盤；先讓輸入框可見再 focus。
  searchBar.value?.classList.add('open')
  focusSearch()
  nextTick(focusSearch)
}

const collapse = () => {
  searchTextModel.value = ''
  expanded.value = false
  searchBar.value?.classList.remove('open')
  searchField.value?.blur()
}

const toggleTag = (tag: Tag) => {
  activeNames.value = tag.isActive
    ? activeNames.value.filter(name => !sameTag(name, tag.name))
    : [ ...activeNames.value, tag.name ]
  activeTagsModel.value = [ ...activeNames.value ]
}
</script>

<style scoped lang="sass">
$padding: 20px
.search-input
  width: 100%
  position: sticky
  top: 0
  background-color: $color_primary
  padding: 8px 0 10px
  z-index: 2
  +max_width()

  &.is-expanded
    padding-top: 16px

.search-bar
  display: flex
  align-items: center
  gap: 8px
  padding: 0 $padding
  margin-bottom: 12px
  &:not(.open)
    position: absolute
    width: 1px
    height: 1px
    margin: 0
    padding: 0
    overflow: hidden
    clip: rect(0 0 0 0)
    opacity: 0
    pointer-events: none

  input
    display: block
    flex: 1
    min-width: 0
    height: 40px
    border-radius: 999px
    border: none
    outline: none
    background-color: #fff
    font-size: 16px
    padding: 0 16px
    text-align: left
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06)
    &::placeholder
      text-align: left
      color: $color_muted

.close,
.search-toggle
  display: flex
  align-items: center
  justify-content: center
  flex-shrink: 0
  width: 44px
  height: 44px
  padding: 0
  border: none
  border-radius: 50%
  background: #fff
  color: $color_dark
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06)
  cursor: pointer
  svg
    width: 22px
    height: 22px

.toolbar
  display: flex
  align-items: flex-start
  gap: 8px
  padding: 0 $padding
  min-height: 44px

.tags
  flex: 1
  min-width: 0
  display: flex
  padding-top: 8px
.tags__hint
  color: #fff
  display: inline-block
  font-weight: $font_weight_medium
  font-size: .8rem
  margin-right: 10px
  text-align: center
  align-content: center
  flex-shrink: 0

.tags__wrapper
  display: flex
  flex-wrap: wrap
  margin-bottom: -8px

.tag
  color: $color_ink
  font-weight: $font_weight_medium
  font-size: .75rem
  background-color: $color_brand_secondary
  border: 1px solid transparent
  padding: 4px 10px
  border-radius: 999px
  margin-right: 8px
  margin-bottom: 8px
  cursor: pointer
  transition: background-color 0.16s ease, border-color 0.16s ease
  &.active
    background-color: $color_soft
    border-color: $color_primary
    color: $color_ink

.search-toggle
  margin-left: auto

.search-input.box-shadow
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08)

@media screen and (min-width: $layout_desktop)
  .search-input
    width: #{"min(#{$content_max}, 100%)"}
    max-width: none
    margin-left: auto
    margin-right: auto
    border-radius: 20px 20px 0 0
</style>
