import type { Record } from '@/types/types'
import {
  formatCurrencyAmounts,
  normalizeCurrency,
  sumAmountsByCurrency,
  type CurrencyAmount
} from '@/utils/currency'
import { formatTwd, roundMoney } from '@/utils/money'
import { splitors } from '@/utils/utils'

export { formatTwd, formatCurrencyAmounts }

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
  totals: CurrencyAmount[]
  items: PersonalSpendingItem[]
}

export interface PersonalSpending {
  total: number
  totals: CurrencyAmount[]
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

// 自己的花費是分攤後的 shouldPay。代墊但分攤為 0、結算單不算。
export function getPersonalShare(record: Record, userId: string): number {
  if (record.isSettlement === true) return 0
  if (typeof record.value !== 'number' || !Number.isFinite(record.value)) return 0
  const calculate = splitors[record.splitor]
  if (!calculate) return 0
  const share = roundMoney(calculate(record).find(item => item.id === userId)?.shouldPay ?? 0)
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
      const totals = sumAmountsByCurrency(monthItems.map(item => ({
        currency: normalizeCurrency(item.record.currency),
        amount: item.share
      })))
      const total = totals.length === 1 ? totals[0].amount : 0
      return { key, year, month, total, totals, items: monthItems }
    })

  const totals = sumAmountsByCurrency(months.flatMap(month => month.totals.map(item => ({
    currency: item.currency,
    amount: item.amount
  }))))

  return {
    total: totals.length === 1 ? totals[0].amount : 0,
    totals,
    months
  }
}
