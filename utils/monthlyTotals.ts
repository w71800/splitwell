import type { Record } from '@/types/types'
import { sumAmountsByCurrency, type CurrencyAmount } from '@/utils/currency'
import { roundMoney } from '@/utils/money'

function monthKey(date: Date | string): string {
  const value = date instanceof Date ? date : new Date(date)
  const year = value.getFullYear()
  const month = value.getMonth() + 1
  if (!Number.isFinite(year) || !Number.isFinite(month)) return ''
  return `${year}-${String(month).padStart(2, '0')}`
}

export interface MonthlyRecordGroup {
  key: string
  year: number
  month: number
  totals: CurrencyAmount[]
  records: Record[]
}

export function selectMonthlyRecordTotals(records: Record[]): MonthlyRecordGroup[] {
  const groups = new Map<string, Record[]>()
  for (const record of records) {
    const key = monthKey(record.fullDate)
    if (!key) continue
    const list = groups.get(key) ?? []
    list.push(record)
    groups.set(key, list)
  }

  return [...groups.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([key, monthRecords]) => {
      const [year, month] = key.split('-').map(Number)
      const totals = sumAmountsByCurrency(
        monthRecords
          .filter(record => record.isSettlement !== true)
          .map(record => ({
            currency: record.currency,
            amount: roundMoney(Number(record.value) || 0)
          }))
      )
      return { key, year, month, totals, records: monthRecords }
    })
}
