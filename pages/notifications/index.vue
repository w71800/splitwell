<template lang="pug">
.notices
  .toolbar(v-if="items.length")
    button.clear(:disabled="clearing" type="button" @click="clearAll") 清空
  .empty(v-if="!items.length")
    SeasonSnow
    span 目前沒有通知
  p.error(v-if="actionError") {{ actionError }}
  .item(
    v-for="item in items"
    :key="item.id"
    :class="{ fresh: freshIds.includes(item.id), link: Boolean(href(item)) }"
  )
    button.main(type="button" @click="open(item)")
      .title {{ item.title }}
      .body {{ item.body }}
      time {{ formatTime(item.createdAt) }}
    button.delete(type="button" aria-label="刪除通知" @click="remove(item.id)") 刪除
</template>

<script setup lang="ts">
import { askUser } from '@/utils/feedback'
import type { AppNotification } from '@/types/types'
import { useNotificationsStore } from '@/store/notifications'
import { storeToRefs } from 'pinia'
import { notificationHref } from '@/utils/notificationNav'

const router = useRouter()
const notificationsStore = useNotificationsStore()
const { items } = storeToRefs(notificationsStore)
const freshIds = ref<string[]>([])
const actionError = ref('')

const formatTime = (value: number) => new Date(value).toLocaleString('zh-TW', { hour12: false })

const href = (item: AppNotification) => notificationHref(item)

const open = (item: AppNotification) => {
  const path = href(item)
  if (path) router.push(path)
}

const remove = async (id: string) => {
  actionError.value = ''
  try {
    await notificationsStore.remove(id)
    freshIds.value = freshIds.value.filter(itemId => itemId !== id)
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : '無法刪除通知'
  }
}

const clearing = ref(false)
const clearAll = async () => {
  if (clearing.value || !await askUser({
    title: '清空全部通知？', message: '所有通知都會移除，帳目和分帳紀錄會保留。',
    icon: 'bell', tone: 'danger', action: '清空通知'
  })) return
  clearing.value = true
  actionError.value = ''
  try {
    await notificationsStore.clearAll()
    freshIds.value = []
  } catch (error) {
    actionError.value = '無法清空通知，請稍後再試。'
  } finally {
    clearing.value = false
  }
}

onMounted(async () => {
  await notificationsStore.load()
  freshIds.value = items.value.filter(item => item.readAt == null).map(item => item.id)
  if (freshIds.value.length) await notificationsStore.markAllRead()
})
</script>

<style scoped lang="sass">
.notices
  display: flex
  flex-direction: column
  gap: 8px
  padding: 16px 0 108px

.toolbar
  display: flex
  justify-content: flex-end

.clear
  border: none
  background: transparent
  color: $color_danger
  font-weight: $font_weight_semibold
  cursor: pointer
  padding: 4px 0

.error
  color: $color_danger
  font-size: 0.85rem

.item
  width: 100%
  display: flex
  align-items: stretch
  gap: 8px
  border: 1px solid $color_line
  border-radius: 16px
  background: #fff
  padding: 14px 16px
  &.fresh
    border-color: $color_accent
    background: $color_accent_soft
    .title,
    .body,
    time
      color: $color_accent

.main
  flex: 1
  text-align: left
  border: none
  background: transparent
  padding: 0
  cursor: default
  .link &
    cursor: pointer

.delete
  flex-shrink: 0
  align-self: center
  border: none
  background: transparent
  color: $color_muted
  font-size: 0.82rem
  cursor: pointer
  padding: 6px 0

.title
  color: $color_ink
  font-weight: $font_weight_semibold

.body
  margin-top: 4px
  color: $color_text
  font-size: 0.92rem

time
  display: block
  margin-top: 8px
  color: $color_muted
  font-size: 0.78rem

.empty
  color: $color_muted
  padding: 24px 0

@media screen and (min-width: $layout_desktop)
  .notices
    padding-bottom: 12px
</style>
