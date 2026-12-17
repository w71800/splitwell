<template lang="pug">
.admin
  p.error(v-if="loadError") {{ loadError }}
  .table-wrap(v-else)
    table
      thead
        tr
          th 名字
          th 帳號
          th 信箱
          th 角色
          th 建立時間
      tbody
        tr(v-for="user in users" :key="user.id")
          td {{ user.displayName }}
          td {{ user.username }}
          td {{ user.email }}
          td {{ roleLabel(user.role) }}
          td {{ formatTime(user.createdAt) }}
    p.empty(v-if="!users.length") 目前沒有使用者
</template>

<script setup lang="ts">
import type { AdminUser } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { storeToRefs } from 'pinia'
import { fetchAdminUsers } from '@/utils/api'

const router = useRouter()
const { role } = storeToRefs(useUserDataStore())
const users = ref<AdminUser[]>([])
const loadError = ref('')

const formatTime = (value: number) => new Date(value).toLocaleString('zh-TW', { hour12: false })
const roleLabel = (value: AdminUser['role']) => value === 'admin' ? '管理員' : '一般使用者'

onMounted(async () => {
  if (role.value !== 'admin') {
    await router.replace('/account')
    return
  }
  try {
    users.value = await fetchAdminUsers()
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '無法載入使用者'
  }
})
</script>

<style scoped lang="sass">
.admin
  padding: 16px 0 108px

.table-wrap
  overflow-x: auto

table
  width: 100%
  border-collapse: collapse
  font-size: 0.92rem

th, td
  text-align: left
  padding: 10px 12px
  border-bottom: 1px solid $color_line
  white-space: nowrap

th
  color: $color_muted
  font-weight: $font_weight_semibold
  font-size: 0.8rem

td
  color: $color_ink

.error,
.empty
  color: $color_muted

.error
  color: $color_secondary

@media screen and (min-width: $layout_desktop)
  .admin
    padding-bottom: 12px
</style>
