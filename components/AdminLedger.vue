<template lang="pug">
.ledger
  form.filters(@submit.prevent="applyFilters")
    label
      span 使用者
      select(v-model="filters.userId" aria-label="使用者")
        option(value="") 全部使用者
        option(v-for="user in users" :key="user.id" :value="user.id") {{ user.displayName }}
    label
      span 群組
      select(v-model="filters.groupId" aria-label="群組")
        option(value="") 全部群組
        option(value="none") 無群組／個人間帳目
        option(v-for="group in groups" :key="group.id" :value="group.id") {{ group.name }}
    label
      span 類型
      select(v-model="filters.type" aria-label="帳目類型")
        option(value="all") 全部
        option(value="record") 一般帳目
        option(value="settlement") 結算
    label.keyword
      span 關鍵字
      input(
        v-model="filters.q"
        type="text"
        placeholder="品項、備註或帳目 ID"
        aria-label="關鍵字"
      )
    label
      span 起始日期
      input(v-model="filters.from" type="date" aria-label="起始日期")
    label
      span 結束日期
      input(v-model="filters.to" type="date" aria-label="結束日期")
    .filter-actions
      button(type="submit" :disabled="loading") 查詢
      button.ghost(type="button" :disabled="loading" @click="resetFilters") 重設

  p.error(v-if="loadError") {{ loadError }}
  p.meta(v-else) 共 {{ total }} 筆
  .table-wrap(v-if="!loadError")
    table
      thead
        tr
          th
          th 日期
          th 類型
          th 品項
          th 金額
          th 付款人
          th 群組
          th 參與人數
          th 建立時間
      tbody
        template(v-for="record in items" :key="record.id")
          tr.record-row(
            :class="{ expanded: expandedId === record.id }"
            @click="toggleExpand(record.id)"
          )
            td.expand {{ expandedId === record.id ? '▾' : '▸' }}
            td {{ formatDate(record.fullDate) }}
            td
              span.badge(:class="record.isSettlement ? 'settlement' : 'record'") {{ record.isSettlement ? '結算' : '一般' }}
            td {{ record.title }}
            td {{ formatAmount(record.value, record.currency) }}
            td {{ record.payer?.displayName || '—' }}
            td {{ record.group?.name || '無群組' }}
            td {{ record.participantCount }}
            td {{ formatTime(record.createdAt) }}
          tr.detail-row(v-if="expandedId === record.id")
            td(colspan="9")
              .detail
                dl.summary
                  div
                    dt 帳目 ID
                    dd {{ record.id }}
                  div
                    dt 分帳方式
                    dd {{ splitorLabel(record.splitor) }}
                  div
                    dt 原始總額
                    dd {{ formatAmount(record.value, record.currency) }}
                  div
                    dt 備註
                    dd {{ record.note || '（無此欄位）' }}
                  div
                    dt 群組
                    dd {{ record.group ? `${record.group.name}（${record.group.id}）` : '無群組' }}
                  div
                    dt 付款人
                    dd(v-if="record.payers.length")
                      span(v-for="payer in record.payers" :key="payer.id") {{ payer.displayName }}（{{ payer.id }}） paid={{ formatAmount(payer.paid, record.currency) }}
                    dd(v-else) —
                .shares-wrap
                  table.shares
                    thead
                      tr
                        th 參與者
                        th 使用者 ID
                        th paid
                        th shouldPay
                        th 淨額
                        th 分攤原始值
                    tbody
                      tr(v-for="share in record.participants" :key="share.userId")
                        td {{ share.displayName }}
                        td.mono {{ share.userId }}
                        td.mono {{ formatAmount(share.paid, record.currency) }}
                        td.mono {{ formatAmount(share.shouldPay, record.currency) }}
                        td.mono {{ formatAmount(share.net, record.currency) }}
                        td.mono {{ share.divisionValue == null ? '—' : formatAmount(share.divisionValue, record.currency) }}
                .share-cards
                  article.share-card(v-for="share in record.participants" :key="`card-${share.userId}`")
                    strong {{ share.displayName }}
                    p.mono {{ share.userId }}
                    p paid={{ formatAmount(share.paid, record.currency) }} ／ shouldPay={{ formatAmount(share.shouldPay, record.currency) }}
                    p 淨額={{ formatAmount(share.net, record.currency) }} ／ 分攤原始值={{ share.divisionValue == null ? '—' : formatAmount(share.divisionValue, record.currency) }}
                p.raw-title 分攤／結算原始 divisions
                ul.raw-list
                  li(v-for="division in record.divisions" :key="division.userId")
                    | {{ division.displayName }}（{{ division.userId }}） value={{ formatAmount(division.value, record.currency) }}
    p.empty(v-if="!loading && !items.length") 沒有符合條件的帳目

  .pager(v-if="!loadError")
    button.ghost(type="button" :disabled="loading || page <= 1" @click="goPage(page - 1)") 上一頁
    span 第 {{ totalPages === 0 ? 0 : page }} / {{ totalPages }} 頁
    button.ghost(type="button" :disabled="loading || page >= totalPages" @click="goPage(page + 1)") 下一頁
</template>

<script setup lang="ts">
import type { AdminGroupOption, AdminLedgerRecord, AdminRecordTypeFilter, AdminUser, Record as SplitRecord } from '@/types/types'
import { fetchAdminGroups, fetchAdminRecords, fetchAdminUsers } from '@/utils/api'
import { formatMoney } from '@/utils/currency'

const PAGE_SIZE = 20

const users = ref<AdminUser[]>([])
const groups = ref<AdminGroupOption[]>([])
const items = ref<AdminLedgerRecord[]>([])
const loadError = ref('')
const loading = ref(false)
const expandedId = ref<string | null>(null)
const page = ref(1)
const total = ref(0)
const totalPages = ref(0)
const filters = reactive({
  userId: '',
  groupId: '',
  type: 'all' as AdminRecordTypeFilter,
  q: '',
  from: '',
  to: ''
})

const formatTime = (value: number) => new Date(value).toLocaleString('zh-TW', { hour12: false })
const formatDate = (value: string) => value.slice(0, 10)
const formatAmount = (value: number, currency: string) => formatMoney(value, currency)
const splitorLabel = (splitor: SplitRecord['splitor']) => {
  if (splitor === 'equal') return '平均'
  if (splitor === 'fixed') return '固定金額'
  if (splitor === 'percentage') return '百分比'
  if (splitor === 'ratio') return '比例'
  return splitor
}

const toggleExpand = (id: string) => {
  expandedId.value = expandedId.value === id ? null : id
}

const loadRecords = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const result = await fetchAdminRecords({
      userId: filters.userId || undefined,
      groupId: filters.groupId || undefined,
      type: filters.type,
      q: filters.q.trim() || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
      page: page.value,
      pageSize: PAGE_SIZE
    })
    items.value = result.items
    total.value = result.total
    totalPages.value = result.totalPages
    page.value = result.page
    if (expandedId.value && !result.items.some(item => item.id === expandedId.value)) {
      expandedId.value = null
    }
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '無法載入總帳目'
  } finally {
    loading.value = false
  }
}

const applyFilters = async () => {
  page.value = 1
  await loadRecords()
}

const resetFilters = async () => {
  filters.userId = ''
  filters.groupId = ''
  filters.type = 'all'
  filters.q = ''
  filters.from = ''
  filters.to = ''
  page.value = 1
  expandedId.value = null
  await loadRecords()
}

const goPage = async (next: number) => {
  page.value = next
  expandedId.value = null
  await loadRecords()
}

onMounted(async () => {
  try {
    const [userRows, groupRows] = await Promise.all([
      fetchAdminUsers(),
      fetchAdminGroups()
    ])
    users.value = userRows
    groups.value = groupRows
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '無法載入篩選選項'
    return
  }
  await loadRecords()
})
</script>

<style scoped lang="sass">
.ledger
  padding-bottom: 8px

.filters
  display: flex
  flex-wrap: wrap
  gap: 10px 12px
  margin-bottom: 14px
  align-items: flex-end

label
  display: flex
  flex-direction: column
  gap: 4px
  min-width: 140px
  flex: 1 1 140px
  span
    color: $color_muted
    font-size: 0.78rem
    font-weight: $font_weight_semibold

label.keyword
  flex: 2 1 200px

select,
input[type='text'],
input[type='date']
  width: 100%
  padding: 8px 10px
  border: 1px solid $color_line
  border-radius: 8px
  background: #fff
  color: $color_ink

.filter-actions
  display: flex
  gap: 8px
  flex: 0 0 auto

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

.record-row
  cursor: pointer
  &.expanded,
  &:hover
    background: $color_soft

.expand
  width: 28px
  color: $color_muted

.badge
  display: inline-block
  padding: 2px 8px
  border-radius: 999px
  font-size: 0.78rem
  &.record
    background: $color_soft
    color: $color_ink
  &.settlement
    background: $color_accent_soft
    color: $color_accent

.detail-row td
  white-space: normal
  background: $color_canvas
  padding: 12px

.detail
  display: flex
  flex-direction: column
  gap: 12px
  position: sticky
  left: 0
  width: min(100%, calc(100vw - 48px))
  max-width: 860px

.summary
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))
  gap: 8px 16px
  margin: 0
  div
    min-width: 0
  dt
    color: $color_muted
    font-size: 0.75rem
  dd
    margin: 2px 0 0
    word-break: break-all

.shares-wrap
  overflow-x: auto

.shares
  width: 100%

.share-cards
  display: none
  flex-direction: column
  gap: 8px

.share-card
  padding: 10px 12px
  border: 1px solid $color_line
  border-radius: 12px
  background: $color_surface
  p
    margin: 4px 0 0
    word-break: break-all

.mono
  font-variant-numeric: tabular-nums
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace

.raw-title
  margin: 0
  color: $color_muted
  font-size: 0.8rem

.raw-list
  margin: 0
  padding-left: 18px

.pager
  display: flex
  align-items: center
  justify-content: flex-end
  flex-wrap: wrap
  gap: 10px
  margin-top: 14px
  color: $color_muted
  font-size: 0.88rem

.meta
  margin: 0 0 8px
  color: $color_muted
  font-size: 0.85rem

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

.error,
.empty
  color: $color_muted

.error
  padding: 8px 12px
  +status_error

@media screen and (max-width: 767px)
  .shares-wrap
    display: none
  .share-cards
    display: flex
  .detail
    width: calc(100vw - 56px)
</style>
