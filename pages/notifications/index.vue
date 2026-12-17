<template lang="pug">
.notices
  p.empty(v-if="!items.length") 目前沒有通知
  button.item(
    v-for="item in items"
    :key="item.id"
    type="button"
    :class="{ fresh: freshIds.includes(item.id), link: Boolean(href(item)) }"
    @click="open(item)"
  )
    .title {{ item.title }}
    .body {{ item.body }}
    time {{ formatTime(item.createdAt) }}
</template>

<script setup lang="ts">
import type { AppNotification } from '@/types/types'
import { useNotificationsStore } from '@/store/notifications'
import { storeToRefs } from 'pinia'

const router = useRouter()
const notificationsStore = useNotificationsStore()
const { items } = storeToRefs(notificationsStore)
const freshIds = ref<string[]>([])

const formatTime = (value: number) => new Date(value).toLocaleString('zh-TW', { hour12: false })

const href = (item: AppNotification) => {
  if (item.type === 'record') return item.recordId ? `/records/${item.recordId}` : ''
  return '/friends'
}

const open = (item: AppNotification) => {
  const path = href(item)
  if (path) router.push(path)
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

.item
  width: 100%
  text-align: left
  border: 1px solid $color_line
  border-radius: 16px
  background: #fff
  padding: 14px 16px
  cursor: default
  &.link
    cursor: pointer
  &.fresh
    border-color: $color_accent
    background: $color_accent_soft
    .title,
    .body,
    time
      color: $color_accent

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
