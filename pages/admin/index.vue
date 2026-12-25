<template lang="pug">
.admin
  .tabs
    button.tab(
      type="button"
      :class="{ active: tab === 'users' }"
      @click="tab = 'users'"
    ) 使用者管理
    button.tab(
      type="button"
      :class="{ active: tab === 'ledger' }"
      @click="tab = 'ledger'"
    ) 總帳目
  AdminLedger(v-if="tab === 'ledger'")
  template(v-else)
    p.error(v-if="loadError") {{ loadError }}
    .table-wrap(v-else)
      table
        thead
          tr
            th 識別名稱
            th 信箱
            th 角色
            th 建立時間
            th
        tbody
          tr(v-for="user in users" :key="user.id")
            td
              input.field(
                v-if="editingId === user.id"
                v-model="draft.displayName"
                type="text"
                aria-label="識別名稱"
              )
              span(v-else) {{ user.displayName }}
            td
              input.field(
                v-if="editingId === user.id"
                v-model="draft.email"
                type="email"
                aria-label="信箱"
              )
              span(v-else) {{ user.email }}
            td {{ roleLabel(user.role) }}
            td {{ formatTime(user.createdAt) }}
            td.actions
              template(v-if="editingId === user.id")
                button(type="button" :disabled="saving" @click="saveEdit(user)") 儲存
                button.ghost(type="button" :disabled="saving" @click="cancelEdit") 取消
              template(v-else)
                button(type="button" :disabled="editingId !== null" @click="startEdit(user)") 修改
                button.ghost(
                  type="button"
                  :disabled="editingId !== null || issuingId !== null"
                  @click="issueResetCode(user)"
                ) 重設碼
                button.ghost(
                  type="button"
                  :disabled="editingId !== null || issuingId !== null || roleSavingId !== null"
                  @click="toggleRole(user)"
                ) {{ user.role === 'admin' ? '取消管理員' : '設為管理員' }}
    p.reset-issued(v-if="issuedReset")
      | 請把重設碼交給 {{ issuedReset.displayName }}：
      strong {{ issuedReset.code }}
      | （15 分鐘內有效，只能用一次）
    p.row-error(v-if="rowError") {{ rowError }}
    p.empty(v-if="!users.length") 目前沒有使用者
</template>

<script setup lang="ts">
import { askUser } from '@/utils/feedback'
import type { AdminUser } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { storeToRefs } from 'pinia'
import { createAdminResetCode, fetchAdminUsers, updateAdminUser, updateAdminUserRole } from '@/utils/api'

const router = useRouter()
const userDataStore = useUserDataStore()
const { role } = storeToRefs(userDataStore)
const tab = ref<'users' | 'ledger'>('users')
const users = ref<AdminUser[]>([])
const loadError = ref('')
const rowError = ref('')
const editingId = ref<string | null>(null)
const saving = ref(false)
const issuingId = ref<string | null>(null)
const roleSavingId = ref<string | null>(null)
const issuedReset = ref<{ displayName: string, code: string } | null>(null)
const draft = reactive({ displayName: '', email: '' })

const formatTime = (value: number) => new Date(value).toLocaleString('zh-TW', { hour12: false })
const roleLabel = (value: AdminUser['role']) => value === 'admin' ? '管理員' : '一般使用者'

const startEdit = (user: AdminUser) => {
  editingId.value = user.id
  draft.displayName = user.displayName
  draft.email = user.email
  rowError.value = ''
}

const cancelEdit = () => {
  editingId.value = null
  rowError.value = ''
}

const issueResetCode = async (user: AdminUser) => {
  issuingId.value = user.id
  rowError.value = ''
  try {
    const issued = await createAdminResetCode(user.id)
    issuedReset.value = { displayName: issued.displayName, code: issued.code }
  } catch (error) {
    rowError.value = error instanceof Error ? error.message : '無法產生重設碼'
  } finally {
    issuingId.value = null
  }
}

const toggleRole = async (user: AdminUser) => {
  const nextRole = user.role === 'admin' ? 'user' : 'admin'
  const action = nextRole === 'admin' ? '設為管理員' : '取消管理員'
  if (roleSavingId.value || !await askUser({
    title: nextRole === 'admin' ? '授予管理員權限？' : '移除管理員權限？',
    message: nextRole === 'admin'
      ? `${user.displayName} 將取得管理員權限。`
      : `${user.displayName} 將失去管理員權限。`,
    icon: 'members', tone: 'warning', action
  })) return

  roleSavingId.value = user.id
  rowError.value = ''
  try {
    const updated = await updateAdminUserRole(user.id, nextRole)
    const index = users.value.findIndex(item => item.id === user.id)
    if (index >= 0) users.value[index] = updated
    await userDataStore.loadUserData().catch(() => {})
    if (userDataStore.role !== 'admin') await router.replace('/settings')
  } catch (error) {
    rowError.value = error instanceof Error ? error.message : '無法更新角色'
  } finally {
    roleSavingId.value = null
  }
}

const saveEdit = async (user: AdminUser) => {
  saving.value = true
  rowError.value = ''
  try {
    const updated = await updateAdminUser(user.id, {
      displayName: draft.displayName,
      email: draft.email
    })
    const index = users.value.findIndex(item => item.id === user.id)
    if (index >= 0) users.value[index] = updated
    editingId.value = null
    await Promise.all([
      userDataStore.loadUserData(),
      useRecordsStore().loadRecords()
    ]).catch(() => {})
  } catch (error) {
    rowError.value = error instanceof Error ? error.message : '無法儲存'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (role.value !== 'admin') {
    await router.replace('/settings')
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

.tabs
  display: flex
  flex-wrap: wrap
  gap: 8px
  margin-bottom: 16px

button.tab,
button.tab:hover:not(:disabled),
button.tab:active:not(:disabled)
  background: $color_surface
  color: $color_ink
  border: 1px solid $color_line
  box-shadow: none
button.tab.active,
button.tab.active:hover:not(:disabled),
button.tab.active:active:not(:disabled)
  background: $color_primary
  color: $color_surface
  border-color: $color_primary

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

.field
  width: 180px
  padding: 6px 8px
  border: 1px solid $color_line
  border-radius: 8px
  background: #fff
  color: $color_ink

.actions
  display: flex
  gap: 8px

button
  padding: 6px 12px
  border: none
  border-radius: 999px
  font-size: 0.85rem
  cursor: pointer
  +press_primary

button.ghost,
button.ghost:disabled
  background: $color_surface
  color: $color_ink
  border: 1px solid $color_primary
  opacity: 1
button.ghost:hover:not(:disabled),
button.ghost:active:not(:disabled)
  background: $color_soft
  color: $color_ink
  box-shadow: inset 0 0 0 1px $color_primary

.reset-issued
  margin: 12px 0 0
  padding: 10px 12px
  border-radius: 12px
  background: $color_soft
  color: $color_ink
  strong
    letter-spacing: 0.12em

.error,
.empty,
.row-error
  color: $color_muted

.error,
.row-error
  padding: 8px 12px
  +status_error

@media screen and (min-width: $layout_desktop)
  .admin
    padding-bottom: 12px
</style>
