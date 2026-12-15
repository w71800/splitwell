<!-- 
  @todo:
  - 要了解一下這邊原先使用 nextTick 的意義（這邊的 DOM 是怎麼更新的，更新循環是什麼）
  - 加上 Topbar
  - 會有個奇怪的高度變化，比其餘頁面的高度還高一些
-->

<template lang="pug">
.page(v-if="isLoading")
  h1 正在加載...
.page(v-else-if="record")
  .page__header
    .header__title {{ title }}
    .header__value ${{ value }}
    .header__date {{ displayDate }}
    .bottom
      .left
        .header__group(v-if="group")
          .icon
            img(src="/icons/group_active.png")
          span {{ group }}
        .header__tags(v-if="tags && tags.length > 0")
          .icon
            img(src="/icons/tag_active.png")
          span.tag(v-for="(tag, index) in tags" :key="`${tag}-${index}`") {{ `#${tag}` }}
      .header__trashcan(@click="handleDeleteRecord")
        .icon
          img(src="/icons/trashcan.png")
  .page__body
    .body__content
      Detail(isPayer :payer="record.payers")
      Detail(v-for="debt in debts" :key="debt.id" :debt="debt")
.page(v-else)
  h1 找不到紀錄
  p 抱歉，無法找到 ID 為 {{ recordId }} 的紀錄。
</template>

<script setup lang="ts">
import Detail from './components/Detail.vue'
import { computed, ref, inject } from 'vue'
import { useRoute } from 'vue-router'
import { useRecordsStore } from '@/store/records'
import { getDebts, getSingleDigitMonth } from '@/utils/utils'
import { useUserDataStore } from '@/store/userData'
import { useRouter } from 'vue-router'
import * as api from '@/utils/api'
import { useSideNotification } from '@/utils/composable'


const router = useRouter()
const route = useRoute()
const { id: recordId } = route.params as { id: string }
const userDataStore = useUserDataStore()
const { id: userId } = storeToRefs(userDataStore)

const showNotification = useSideNotification()

const { getRecordById, deleteRecord, createDebtTracker } = useRecordsStore()
const { records } = storeToRefs(useRecordsStore())

const debtTracker = computed(() => createDebtTracker(recordId))
const record = computed(() => getRecordById(recordId))
const title = computed(() => record.value?.title || '')
const value = computed(() => record.value?.value || 0)
const debts = computed(() => record.value ? getDebts(record.value) : [])
const tags = computed(() => (record.value?.participants.find(participant => participant.id === userId.value)?.tags || []).map(tag => tag.trim()).filter(Boolean))
const group = computed(() => record.value?.group?.name || null)
const isLoading = inject('isLoading') as Ref<boolean>

const displayDate = computed(() => {
  const [ year, month, day ] = record.value?.fullDate?.toISOString().split("T")[0].split('-') || ["1900", "1", "1"]
  return `${year} 年 ${month} 月 ${day} 日`
})

const handleDeleteRecord = async () => {
  let yes = confirm('確定要刪除這筆紀錄嗎？')
  if (yes) {
    try {
      isLoading.value = true
      await api.deleteRecord(recordId)
      await deleteRecord(recordId)
      router.push('/records')
      
      setTimeout(() => {
        showNotification('success')
      }, 1000)
    } catch (error) {
      console.error(error)
      showNotification('error')
    } finally {
      setTimeout(() => {
        isLoading.value = false
      }, 1000)
    }
  }
}
</script>

<style scoped lang="sass">
.icon
  +block_size(16px)
  margin-right: 6px
  img
    +block_size(100%)
    object-fit: contain
.bottom
  padding: 2px 0 0
  display: flex
  align-items: center
  justify-content: space-between
  gap: 12px
.left
  display: flex
  align-items: center
  flex-wrap: wrap
  gap: 8px


.page
  padding: 12px 4px 96px
  color: $color_ink
  &__header
    padding-bottom: 18px
  &__body
    padding: 0

.body__content
  padding: 6px 16px
  background: #f7faf8
  border: 1px solid $color_line
  border-radius: 16px

.header
  &__title
    font-size: 1.45rem
    font-weight: $font_weight_semibold
    color: $color_ink
    letter-spacing: 0.01em
  &__value
    font-size: 2.1rem
    margin: 6px 0 8px
    font-weight: $font_weight_bold
    letter-spacing: -0.03em
    font-variant-numeric: tabular-nums
    color: $color_ink
  &__date
    color: $color_muted
    font-size: .9rem
    font-weight: $font_weight_regular
    margin-bottom: 16px
  &__group, &__tags
    display: inline-flex
    align-items: center
    font-size: .78rem
    font-weight: $font_weight_semibold
    color: $color_primary
  &__group
    padding: 5px 10px 5px 8px
    border-radius: 999px
    background: rgba($color_primary, 0.1)
  &__tags
    gap: 6px
    .tag
      padding: 5px 10px
      border-radius: 999px
      background: rgba($color_primary, 0.1)
  &__trashcan
    +block_size(36px)
    display: flex
    align-items: center
    justify-content: center
    border-radius: 10px
    cursor: pointer
    transition: background-color 0.16s ease
    &:hover
      background: rgba($color_secondary, 0.08)
    .icon
      +block_size(20px)
      margin: 0

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 28px
</style>