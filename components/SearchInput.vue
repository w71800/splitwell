<!-- 
  @todo:
  - 每個人專屬的標籤，所以在 Record 的參與者中，要存放各自的標籤值
-->

<template lang="pug">
.search-input
  input(
    type="text"
    placeholder="搜尋帳目"
    v-model="searchTextModel"
  )
  .tags
    .tags__hint 標籤：
    .tags__wrapper
      .tag(
        v-for="tag in tags"
        :key="tag.name"
        :class="{ active: tag.isActive }"
        @click="toggleTag(tag)"
      ) {{ tag.name }}
</template>

<script setup lang="ts">
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData';
import { getTags } from '@/utils/utils';

interface Tag {
  name: string
  isActive: boolean
}

const searchTextModel = defineModel<string>('searchText')
const activeTagsModel = defineModel<string[]>('activeTags')

const { records } = storeToRefs(useRecordsStore())
const { id: userId } = storeToRefs(useUserDataStore())
const activeNames = ref<string[]>([])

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
  padding: 16px 0px
  z-index: 2
  +max_width()
  input
    display: block
    margin: 0 auto
    width: calc( 100% - 2 * $padding )
    height: 40px
    border-radius: 999px
    border: none
    outline: none
    background-color: #fff
    font-size: 1rem
    margin-bottom: 14px
    padding: 0 16px
    text-align: left
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06)
    &::placeholder
      text-align: left
      color: $color_muted
  .tags
    padding-left: $padding
    padding-right: $padding
    display: flex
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
