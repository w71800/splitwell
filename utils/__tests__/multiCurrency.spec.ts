import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { Record } from '@/types/types'
import DebtsTracker, { collectSubjectBalances } from '@/utils/DebtsTracker'
import { friendRelationship, friendRelationshipByCurrency, getDebts, getSummary } from '@/utils/utils'
import { selectMonthlyRecordTotals } from '@/utils/monthlyTotals'
import { formatCurrencyAmounts } from '@/utils/currency'
import { transformSettlement, settlementFromBalance, applySettlementCurrency } from '@/store/settlements'
import { useUserDataStore } from '@/store/userData'

const me = { id: 'me', displayName: '我', avatar: null }
const friend = { id: 'friend', displayName: '潘威利', avatar: null }

function bill(input: {
  id: string
  payer: typeof me
  value: number
  currency?: string
  fullDate?: Date
}): Record {
  return {
    id: input.id,
    title: input.id,
    value: input.value,
    currency: input.currency ?? 'TWD',
    fullDate: input.fullDate ?? new Date(2026, 2, 20),
    participants: [me, friend],
    divisions: [
      { ...me, value: 1 },
      { ...friend, value: 1 }
    ],
    payers: { ...input.payer, paid: input.value },
    splitor: 'equal',
    group: null
  }
}

describe('多幣別計算', () => {
  it('getDebts 會帶上正規化後的幣別，且計算規則與單幣別相同', () => {
    const twd = getDebts(bill({ id: 'twd', payer: me, value: 200 }))
    const jpy = getDebts(bill({ id: 'jpy', payer: me, value: 200, currency: 'JPY' }))
    const legacy = getDebts(bill({ id: 'legacy', payer: me, value: 200, currency: 'EUR' }))

    expect(twd.map(item => item.debt)).toEqual(jpy.map(item => item.debt))
    expect(jpy.every(item => item.currency === 'JPY')).toBe(true)
    expect(legacy.every(item => item.currency === 'TWD')).toBe(true)
  })

  it('DebtsTracker 只加總同一幣別，不會把台幣和日幣直接相加', () => {
    const records = [
      bill({ id: 'twd', payer: me, value: 1000, currency: 'TWD' }),
      bill({ id: 'jpy', payer: friend, value: 6000, currency: 'JPY' })
    ]

    expect(new DebtsTracker(me.id, records[0]).getBalance(friend.id)).toBe(500)
    expect(collectSubjectBalances(me.id, records, friend.id)).toEqual([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: -3000 },
      { currency: 'USD', value: 0 }
    ])
  })

  it('getSummary 依幣別分組，混合方向時保留各幣別餘額', () => {
    const summary = getSummary([
      bill({ id: 'twd', payer: me, value: 1000, currency: 'TWD' }),
      bill({ id: 'jpy', payer: friend, value: 6000, currency: 'JPY' })
    ], me.id)

    const partial = summary.partial.find(item => item.id === friend.id)
    expect(partial?.balances).toEqual([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: -3000 }
    ])
    expect(friendRelationshipByCurrency(partial?.balances ?? [], '潘威利').lines).toEqual([
      { text: '你應收潘威利', amountText: 'NT$500', payable: false },
      { text: '你應付潘威利', amountText: '¥3,000', payable: true }
    ])
  })

  it('單幣別 friendRelationship 舊行為不變', () => {
    expect(friendRelationship(111, '潘威利')).toEqual({
      text: '你應收潘威利',
      amount: 111,
      settled: false
    })
    expect(friendRelationshipByCurrency([{ currency: 'TWD', value: 111 }], '潘威利')).toMatchObject({
      text: '你應收潘威利',
      amount: 111,
      amountText: 'NT$111',
      settled: false
    })
  })

  it('同方向多幣別以 + 顯示，全部結清才顯示無欠款', () => {
    expect(friendRelationshipByCurrency([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: 3000 }
    ], '潘威利')).toMatchObject({
      text: '你應收潘威利',
      amountText: 'NT$500 + ¥3,000',
      settled: false
    })
    expect(friendRelationshipByCurrency([
      { currency: 'TWD', value: 0.04 },
      { currency: 'JPY', value: -0.02 }
    ], '潘威利').settled).toBe(true)
  })

  it('月總計依幣別分開加總，結算單不列入', () => {
    const groups = selectMonthlyRecordTotals([
      bill({ id: 'twd', payer: me, value: 500, currency: 'TWD', fullDate: new Date(2026, 2, 3) }),
      bill({ id: 'jpy', payer: me, value: 3000, currency: 'JPY', fullDate: new Date(2026, 2, 8) }),
      {
        ...bill({ id: 'settle', payer: friend, value: 100, currency: 'TWD', fullDate: new Date(2026, 2, 9) }),
        isSettlement: true
      }
    ])

    expect(groups).toHaveLength(1)
    expect(groups[0].totals).toEqual([
      { currency: 'TWD', amount: 500 },
      { currency: 'JPY', amount: 3000 }
    ])
    expect(formatCurrencyAmounts(groups[0].totals)).toBe('NT$500 + ¥3,000')
  })
})

describe('多幣別結算', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useUserDataStore().$patch({
      id: me.id,
      displayName: me.displayName,
      friends: [{ ...friend }]
    } as any)
  })

  it('切換幣別會帶入該幣別未結清金額與方向', () => {
    const draft = {
      ...settlementFromBalance(me.id, friend.id, { currency: 'TWD', value: 500 }),
      balances: [
        { currency: 'TWD' as const, value: 500 },
        { currency: 'JPY' as const, value: -3000 }
      ]
    }

    expect(draft.currency).toBe('TWD')
    expect(draft.value).toBe(500)
    expect(draft.debtor.id).toBe(friend.id)
    expect(draft.creditor.id).toBe(me.id)

    const switched = applySettlementCurrency(draft, 'JPY', me.id)
    expect(switched.currency).toBe('JPY')
    expect(switched.value).toBe(3000)
    expect(switched.debtor.id).toBe(me.id)
    expect(switched.creditor.id).toBe(friend.id)
  })

  it('送出後寫入對應幣別的結算紀錄，且只沖掉該幣別', () => {
    const records = [
      bill({ id: 'twd', payer: me, value: 1000, currency: 'TWD' }),
      bill({ id: 'jpy', payer: friend, value: 6000, currency: 'JPY' })
    ]
    const settlement = {
      ...transformSettlement(settlementFromBalance(me.id, friend.id, { currency: 'JPY', value: -3000 })),
      id: 'settle-jpy'
    }

    expect(settlement.currency).toBe('JPY')
    expect(collectSubjectBalances(me.id, [...records, settlement], friend.id)).toEqual([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: 0 },
      { currency: 'USD', value: 0 }
    ])
  })
})
