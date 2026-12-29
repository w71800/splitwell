import { defineStore } from 'pinia'
import type { Record } from '@/types/types'
import * as api from '@/utils/api'
import DebtsTracker from '@/utils/DebtsTracker'
import { normalizeRecordMoney } from '@/utils/money'
import { useUserDataStore } from './userData'
import { currentMonthRange, isMonthKey, selectPersonalSpending, type PersonalSpending } from './personalSpending'
import { resetRecordsFilter } from '@/composables/recordsFilter'

function recordTimestamp(record: Record): number {
  const time = record.fullDate instanceof Date
    ? record.fullDate.getTime()
    : new Date(record.fullDate).getTime()
  return Number.isFinite(time) ? time : 0
}

// 與 GET /api/records 的 orderBy(desc(fullDate), desc(createdAt)) 相同：新上舊下，同日依建立時間新到舊。
export function compareRecordsNewestFirst(left: Record, right: Record): number {
  const byDate = recordTimestamp(right) - recordTimestamp(left)
  if (byDate !== 0) return byDate
  return (right.createdAt ?? 0) - (left.createdAt ?? 0)
}

function sortRecordsNewestFirst(records: Record[]): Record[] {
  return [...records].sort(compareRecordsNewestFirst)
}

export const useRecordsStore = defineStore('records', {
  state: () => ({
    records: [] as Record[],
    isLoading: false,
    error: null,
    spendingRange: currentMonthRange()
  }),
  actions: {
    setRecords(newRecords: Record[]) { // 載入紀錄s
      this.records = sortRecordsNewestFirst(newRecords.map(record => normalizeRecordMoney(record)))
    },
    addRecord(record: Record) { // 新增紀錄
      const normalized = normalizeRecordMoney({
        ...record,
        createdAt: record.createdAt ?? Date.now()
      })
      this.records = sortRecordsNewestFirst([...this.records, normalized])
      return normalized.id
    },
    deleteRecord(recordId: string) { // 刪除紀錄
      this.records = this.records.filter(record => record.id !== recordId)
    },
    updateRecord(record: Record) {  // 替換紀錄
      const { id: targetId } = record
      const previous = this.records.find(item => item.id == targetId)
      const normalized = normalizeRecordMoney({
        ...record,
        createdAt: record.createdAt ?? previous?.createdAt
      })
      this.records = sortRecordsNewestFirst(
        this.records.map(item => item.id == targetId ? normalized : item)
      )
      return targetId
    },
    clearRecords() {
      this.$reset()
      resetRecordsFilter()
    },
    setSpendingBound(bound: 'from' | 'to', value: string) {
      if (!isMonthKey(value)) return
      this.spendingRange = { ...this.spendingRange, [bound]: value }
    },
    async loadRecords() {
      try {
        const recordDatas = await api.fetchRecords()
        this.setRecords(recordDatas)
      } catch (error) {
        throw error
      }
    }
  },
  getters: {
    getRecordsByGroup: (state) => (groupId: string): Record[] => {
      return state.records.filter(record => record.group?.id === groupId)
    },
    getRecordsByFriend: (state) => (friendId: string): Record[] => {
      return state.records.filter(record => record.participants.some(participant => participant.id === friendId))
    },
    getRecordById: (state) => (recordId: string): Record | undefined => {
      return state.records.find(record => record.id === recordId)
    },
    createDebtTracker: (state) => (recordId: string): DebtsTracker => {
      const record = state.records.find(record => record.id === recordId)
      const userDataStore = useUserDataStore()
      const { id: userId } = storeToRefs(userDataStore)
      
      if (!record) throw new Error('Record not found')
      return new DebtsTracker(userId.value, record)
    },
    personalSpending(state): PersonalSpending {
      const userId = useUserDataStore().id
      return selectPersonalSpending(state.records, userId, state.spendingRange)
    }
  }
})