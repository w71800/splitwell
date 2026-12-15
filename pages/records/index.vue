<template lang="pug">
.page
  h1.page-title 帳目總表
  .records(v-if="displayRecords.length > 0")
    Record(v-for="record in displayRecords" :key="record.id" :record="record")
  .no-records(v-else)
    .text 目前無帳目紀錄
</template>

<script setup lang="ts">
import { useRecordsStore } from '@/store/records'
import { filterRecords } from '@/utils/utils'
import { ref, provide, inject } from 'vue'

definePageMeta({
  layout: 'records'
})

const { records } = storeToRefs(useRecordsStore())

const activeTags = inject<Ref<string[]>>('activeTags')
const searchText = inject<Ref<string>>('searchText')

const displayRecords = computed(() => filterRecords(records.value, { tags: activeTags.value, searchText: searchText.value }))

</script>
<style scoped lang="sass">
.page
  padding-bottom: 88px
.no-records
  text-align: center
  margin-top: 48px
  font-size: 1rem
  font-weight: $font_weight_medium
  color: $color_muted

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 8px
</style>
