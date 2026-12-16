import type { Record } from '@/types/types'
import { splitors } from '@/utils/utils'

export interface MonthRange {
  from: string
  to: string
}

export interface PersonalSpendingItem {
  record: Record
  share: number
}

export interface PersonalSpendingMonth {
  key: string
  year: number
  month: number
  total: number
  items: PersonalSpendingItem[]
}

export interface PersonalSpending {
  total: number
  months: PersonalSpendingMonth[]
}

const MONTH_KEY = /^(\d{4})-(\d{2})$/

export function isMonthKey(value: string): boolean {
  const match = MONTH_KEY.exec(value)
  if (!match) return false
  const month = Number(match[2])
  return month >= 1 && month <= 12
}

export function localDateParts(date: Date | string): { year: number, month: number, day: number } {
  const value = date instanceof Date ? date : new Date(date)
  return {
    year: value.getFullYear(),
    month: value.getMonth() + 1,
    day: value.getDate()
  }
}

export function localMonthKey(date: Date | string): string {
  const { year, month } = localDateParts(date)
  if (!Number.isFinite(year) || !Number.isFinite(month)) return ''
  return `${year}-${String(month).padStart(2, '0')}`
}

export function currentMonthRange(date = new Date()): MonthRange {
  const key = localMonthKey(date)
  return { from: key, to: key }
}

export function formatTwd(amount: number): string {
  if (!Number.isFinite(amount)) return '0'
  const rounded = Math.round(amount * 100) / 100
  return rounded.toLocaleString('zh-TW', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2
  })
}

// 自己的花費是分攤後的 shouldPay。代墊但分攤為 0、結算單、非 TWD 都不算。
export function getPersonalShare(record: Record, userId: string): number {
  if (record.isSettlement === true) return 0
  if (record.currency !== 'TWD') return 0
  if (typeof record.value !== 'number' || !Number.isFinite(record.value)) return 0
  const calculate = splitors[record.splitor]
  if (!calculate) return 0
  const share = calculate(record).find(item => item.id === userId)?.shouldPay ?? 0
  if (!Number.isFinite(share) || share <= 0) return 0
  return share
}

export function selectPersonalSpending(records: Record[], userId: string, range: MonthRange): PersonalSpending {
  const from = range.from <= range.to ? range.from : range.to
  const to = range.from <= range.to ? range.to : range.from
  const items = records
    .map(record => ({ record, share: getPersonalShare(record, userId) }))
    .filter(item => item.share > 0)
    .filter(item => {
      const key = localMonthKey(item.record.fullDate)
      return key >= from && key <= to
    })
    .sort((left, right) => right.record.fullDate.getTime() - left.record.fullDate.getTime())

  const groups = new Map<string, PersonalSpendingItem[]>()
  for (const item of items) {
    const key = localMonthKey(item.record.fullDate)
    const list = groups.get(key) ?? []
    list.push(item)
    groups.set(key, list)
  }

  const months = [...groups.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([key, monthItems]) => {
      const [year, month] = key.split('-').map(Number)
      const total = monthItems.reduce((sum, item) => sum + item.share, 0)
      return { key, year, month, total, items: monthItems }
    })

  return {
    total: months.reduce((sum, month) => sum + month.total, 0),
    months
  }
}
