import { createPinia, setActivePinia } from 'pinia'
import type { Division, Payer, Record as SplitRecord } from '@/types/types'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import {
  getPersonalShare,
  localMonthKey,
  selectPersonalSpending
} from '@/store/personalSpending'
import { formatCurrencyAmounts } from '@/utils/currency'

const you = { id: 'you', displayName: '你', avatar: null, email: 'you@example.com' }
const hua = { id: 'hua', displayName: '小華', avatar: null, email: 'hua@example.com' }

const share = (person: typeof you, value: number): Division => ({
  id: person.id,
  displayName: person.displayName,
  avatar: person.avatar,
  value
})

const payer = (person: typeof you, paid: number): Payer => ({
  ...person,
  paid
})

const record = (input: Partial<SplitRecord> & Pick<SplitRecord, 'value' | 'splitor' | 'divisions' | 'fullDate'>): SplitRecord => {
  const paidBy = input.payers ?? payer(you, input.value ?? 0)
  return {
    id: input.id ?? 'record-1',
    title: input.title ?? '測試帳',
    value: input.value,
    currency: input.currency ?? 'TWD',
    fullDate: input.fullDate,
    participants: input.participants ?? [you, hua],
    divisions: input.divisions,
    payers: paidBy,
    splitor: input.splitor,
    group: null,
    isSettlement: input.isSettlement
  }
}

describe('個人花費', () => {
  it('用分攤後的金額，而不是分攤欄位的原始值', () => {
    const bill = record({
      value: 200,
      splitor: 'percentage',
      fullDate: new Date(2026, 2, 15),
      divisions: [share(you, 25), share(hua, 75)]
    })

    expect(getPersonalShare(bill, you.id)).toBe(50)
  })

  it('三人平分 200 時，個人花費使用最大餘數法後的一位小數', () => {
    const fang = { id: 'fang', displayName: '小芳', avatar: null, email: 'fang@example.com' }
    const bill = record({
      value: 200,
      splitor: 'equal',
      fullDate: new Date(2026, 2, 15),
      participants: [you, hua, fang],
      divisions: [share(you, 1), share(hua, 1), share(fang, 1)],
      payers: payer(you, 200)
    })

    expect(getPersonalShare(bill, you.id)).toBe(66.6)
    expect(getPersonalShare(bill, hua.id)).toBe(66.7)
  })

  it('自己付了全額但沒有分攤時，花費是 0', () => {
    const bill = record({
      value: 200,
      splitor: 'equal',
      fullDate: new Date(2026, 2, 15),
      divisions: [share(you, 0), share(hua, 1)],
      payers: payer(you, 200)
    })

    expect(getPersonalShare(bill, you.id)).toBe(0)
  })

  it('已結清的消費仍列入，結算單排除', () => {
    const dinner = record({
      id: 'dinner',
      title: '晚餐',
      value: 300,
      splitor: 'equal',
      fullDate: new Date(2026, 2, 10),
      divisions: [share(you, 1), share(hua, 1)]
    })
    const settlement = record({
      id: 'settlement',
      title: '結算 150 TWD',
      value: 150,
      splitor: 'fixed',
      fullDate: new Date(2026, 2, 20),
      isSettlement: true,
      divisions: [share(you, 150), share(hua, -150)],
      payers: payer(hua, 0)
    })

    const result = selectPersonalSpending(
      [dinner, settlement],
      you.id,
      { from: '2026-03', to: '2026-03' }
    )

    expect(result.months).toHaveLength(1)
    expect(result.months[0].items.map(item => item.record.id)).toEqual(['dinner'])
    expect(result.months[0].total).toBe(150)
    expect(result.months[0].totals).toEqual([{ currency: 'TWD', amount: 150 }])
  })

  it('依幣別分開加總，並以本地月份分組', () => {
    const march = record({
      id: 'march',
      value: 100,
      splitor: 'fixed',
      fullDate: new Date(2026, 2, 1),
      divisions: [share(you, 40), share(hua, 60)]
    })
    const april = record({
      id: 'april',
      value: 80,
      splitor: 'fixed',
      fullDate: new Date(2026, 3, 2),
      divisions: [share(you, 80)]
    })
    const usd = record({
      id: 'usd',
      value: 20,
      currency: 'USD',
      splitor: 'fixed',
      fullDate: new Date(2026, 2, 8),
      divisions: [share(you, 20)]
    })

    const result = selectPersonalSpending(
      [march, april, usd],
      you.id,
      { from: '2026-04', to: '2026-03' }
    )

    expect(localMonthKey(march.fullDate)).toBe('2026-03')
    expect(result.months.map(month => month.key)).toEqual(['2026-04', '2026-03'])
    expect(result.months[0].items.map(item => item.record.id)).toEqual(['april'])
    expect(result.months[1].items.map(item => item.record.id)).toEqual(['usd', 'march'])
    expect(result.months[1].totals).toEqual([
      { currency: 'TWD', amount: 40 },
      { currency: 'USD', amount: 20 }
    ])
    expect(result.totals).toEqual([
      { currency: 'TWD', amount: 120 },
      { currency: 'USD', amount: 20 }
    ])
    expect(formatCurrencyAmounts(result.totals)).toBe('NT$120 + US$20')
  })

  it('區間外的帳目不出現', () => {
    const bill = record({
      value: 90,
      splitor: 'fixed',
      fullDate: new Date(2026, 0, 31),
      divisions: [share(you, 90)]
    })

    const result = selectPersonalSpending([bill], you.id, { from: '2026-02', to: '2026-02' })
    expect(result.months).toEqual([])
    expect(result.total).toBe(0)
    expect(result.totals).toEqual([])
  })

  it('getter 使用目前使用者與 store 裡的月份區間', () => {
    setActivePinia(createPinia())
    const user = useUserDataStore()
    user.id = you.id
    const records = useRecordsStore()
    records.setSpendingBound('from', '2026-03')
    records.setSpendingBound('to', '2026-03')
    records.setRecords([
      record({
        id: 'mine',
        value: 100,
        splitor: 'fixed',
        fullDate: new Date(2026, 2, 4),
        divisions: [share(you, 30), share(hua, 70)]
      }),
      record({
        id: 'other-month',
        value: 50,
        splitor: 'fixed',
        fullDate: new Date(2026, 4, 4),
        divisions: [share(you, 50)]
      })
    ])

    expect(records.personalSpending.months.map(month => month.items[0].record.id)).toEqual(['mine'])
    expect(records.personalSpending.months[0].items[0].share).toBe(30)
    expect(formatCurrencyAmounts(records.personalSpending.totals)).toBe('NT$30')
  })
})
