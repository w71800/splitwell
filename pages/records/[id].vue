<!-- 
  @todo:
  - 要了解一下這邊原先使用 nextTick 的意義（這邊的 DOM 是怎麼更新的，更新循環是什麼）
  - 加上 Topbar
  - 會有個奇怪的高度變化，比其餘頁面的高度還高一些
-->

<template lang="pug">
NotFound(v-if="showLoadError" kind="load-error" @retry="retryLoad")
NotFound(v-else-if="showMissing" kind="record")
.page(v-else-if="record")
  .page__header
    .header__title {{ title }}
    .header__value {{ formatMoney(value, record?.currency) }}
    .header__date {{ displayDate }}
    .bottom
      .left
        .header__group(v-if="group")
          .icon
            GroupIcon
          span {{ group }}
        .header__tags(v-if="tags && tags.length > 0")
          .icon
            svg(viewBox="0 0 24 24" fill="currentColor" aria-hidden="true")
              path(d="M3.2 12.1V4.6A1.4 1.4 0 0 1 4.6 3.2h7.5a1.4 1.4 0 0 1 1 .4l7.9 7.9a1.4 1.4 0 0 1 0 2l-6.4 6.4a1.4 1.4 0 0 1-2 0L3.6 13.1a1.4 1.4 0 0 1-.4-1z")
              circle(cx="8.1" cy="8.1" r="1.35" fill="#fff")
          span.tag(v-for="(tag, index) in tags" :key="`${tag}-${index}`") {{ `#${tag}` }}
      button.header__trashcan(type="button" aria-label="刪除帳目" @click="handleDeleteRecord")
        .icon
          UiIcon(name="trash")
  .page__body
    .body__content
      Detail(isPayer :payer="record.payers" :currency="record.currency")
      Detail(v-for="debt in debts" :key="debt.id" :debt="debt" :currency="record.currency")
</template>

<script setup lang="ts">
import { askUser } from '@/utils/feedback'
import Detail from './components/Detail.vue'
import NotFound from '@/components/NotFound.vue'
import { computed, inject, ref, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useRecordsStore } from '@/store/records'
import { getDebts } from '@/utils/utils'
import { formatMoney } from '@/utils/currency'
import { useUserDataStore } from '@/store/userData'
import { useRouter } from 'vue-router'
import * as api from '@/utils/api'
import { useToast } from '@/utils/composable'
import useLoading from '@/composables/loading'
import useAppDataStatus from '@/composables/appData'
import { routeParamId, shouldShowLoadError, shouldShowMissing } from '@/utils/notFound'


const router = useRouter()
const route = useRoute()
const recordId = computed(() => routeParamId(route.params.id as string | string[] | undefined))
const userDataStore = useUserDataStore()
const { id: userId } = storeToRefs(userDataStore)
const dataStatus = useAppDataStatus()
const isLoading = inject('isLoading') as Ref<boolean>
const initApp = inject('initApp') as (then?: () => unknown) => Promise<void>

const showToast = useToast()

const { getRecordById, deleteRecord } = useRecordsStore()

const liveRecord = computed(() => getRecordById(recordId.value))
const heldRecord = ref(liveRecord.value)
watch(liveRecord, (value) => {
  if (value) heldRecord.value = value
}, { immediate: true })
watch(recordId, () => {
  heldRecord.value = getRecordById(recordId.value)
})
const record = computed(() => liveRecord.value ?? heldRecord.value)
const showLoadError = computed(() => shouldShowLoadError(dataStatus.value))
const showMissing = computed(() => shouldShowMissing({
  dataStatus: dataStatus.value,
  loading: Boolean(isLoading?.value),
  found: Boolean(liveRecord.value || heldRecord.value)
}))
const retryLoad = () => initApp().catch((error) => console.error(error))
const title = computed(() => record.value?.title || '')
const value = computed(() => Number(record.value?.value) || 0)
const debts = computed(() => record.value ? getDebts(record.value) : [])
const tags = computed(() => (record.value?.participants.find(participant => participant.id === userId.value)?.tags || []).map(tag => tag.trim()).filter(Boolean))
const group = computed(() => record.value?.group?.name || null)
const withLoading = useLoading()

const displayDate = computed(() => {
  const [ year, month, day ] = record.value?.fullDate?.toISOString().split("T")[0].split('-') || ["1900", "1", "1"]
  return `${year} 年 ${month} 月 ${day} 日`
})

const handleDeleteRecord = async () => {
  if (!record.value || !await askUser({
    title: '刪除這筆帳目？',
    message: `${title.value} · ${formatMoney(value.value, record.value?.currency)}\n刪除後無法復原這筆紀錄。`,
    icon: 'trash', tone: 'danger', action: '刪除帳目'
  })) return
  try {
    await withLoading(async () => {
      await api.deleteRecord(recordId.value)
      await router.push('/records')
      await nextTick()
      deleteRecord(recordId.value)
    })
    showToast('success', '已刪除帳目')
  } catch (error) {
    console.error(error)
    showToast('error', '刪除失敗，請稍後再試')
  }
}
</script>

<style scoped lang="sass">
.icon
  +block_size(16px)
  margin-right: 6px
  img, svg
    display: block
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
    color: $color_ink
    .icon
      color: $color_dark
  &__group
    padding: 5px 10px 5px 8px
    border-radius: 999px
    background: $color_soft
  &__tags
    gap: 6px
    .tag
      padding: 5px 10px
      border-radius: 999px
      background: $color_brand_secondary
      border: 1px solid $color_primary
      color: $color_ink
  &__trashcan
    padding: 0
    background: transparent
    border: 0
    +block_size(36px)
    display: flex
    align-items: center
    justify-content: center
    border-radius: 10px
    color: $color_danger
    cursor: pointer
    transition: background-color 0.16s ease
    &:hover
      background: $color_danger_soft
    .icon
      +block_size(20px)
      margin: 0

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 28px
</style>