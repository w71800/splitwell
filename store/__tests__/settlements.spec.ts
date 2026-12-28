import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createSettlement, transformSettlement } from '@/store/settlements'
import { useUserDataStore } from '@/store/userData'
import DebtsTracker from '@/utils/DebtsTracker'
import { getSettlementError } from '@/utils/utils'
import type { Record as SplitRecord } from '@/types/types'

const pang = { id: 'pang', displayName: '嗙', avatar: null }
const chun = { id: 'chun', displayName: '小淳', avatar: null }

const ramen: SplitRecord = {
  id: 'ramen',
  title: '拉麵',
  value: 900,
  currency: 'TWD',
  fullDate: new Date('2026-12-24T04:51:23.227Z'),
  participants: [{ ...chun }, { ...pang }],
  divisions: [{ ...chun, value: 900 }, { ...pang, value: 900 }],
  payers: { ...pang, paid: 900 },
  splitor: 'equal',
  group: null
}

function loginAs(user: typeof pang, friend: typeof pang) {
  const userData = useUserDataStore()
  userData.$patch({ id: user.id, displayName: user.displayName, friends: [{ ...friend }] } as any)
}

function balanceBetween(records: SplitRecord[], userId: string, friendId: string) {
  return records.reduce((sum, record) => sum + new DebtsTracker(userId, record).getBalance(friendId), 0)
}

describe('settlements', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('欠款方自己結算時，金額存成正數', () => {
    loginAs(chun, pang)
    const settlement = createSettlement(chun.id, pang.id, -450)

    expect(settlement.value).toBe(450)
    expect(settlement.debtor.id).toBe(chun.id)
    expect(settlement.creditor.id).toBe(pang.id)
    expect(settlement.currency).toBe('TWD')
  })

  it('可以建立指定幣別的結算', () => {
    loginAs(chun, pang)
    const settlement = createSettlement(chun.id, pang.id, -3000, 'JPY')
    expect(settlement.currency).toBe('JPY')
    expect(settlement.value).toBe(3000)
    expect(transformSettlement(settlement).currency).toBe('JPY')
  })

  it('欠款方結算後，雙方餘額都歸零', () => {
    loginAs(chun, pang)
    const settlement: SplitRecord = {
      ...transformSettlement(createSettlement(chun.id, pang.id, -450)),
      id: 'settlement'
    }

    expect(balanceBetween([ramen], pang.id, chun.id)).toBe(450)
    expect(balanceBetween([ramen, settlement], pang.id, chun.id)).toBe(0)
    expect(balanceBetween([ramen, settlement], chun.id, pang.id)).toBe(0)
  })

  it('拒絕金額為 0 或負數的結算', () => {
    loginAs(chun, pang)
    const settlement = createSettlement(chun.id, pang.id, 450)

    expect(() => transformSettlement({ ...settlement, value: 0 })).toThrow('結算金額必須大於 0')
    expect(() => transformSettlement({ ...settlement, value: -450 })).toThrow('結算金額必須大於 0')
  })

  it('getSettlementError 只接受四捨五入後大於 0 的金額', () => {
    expect(getSettlementError(450)).toBeNull()
    expect(getSettlementError(0.1)).toBeNull()
    expect(getSettlementError(0.04)).toBe('結算金額必須大於 0')
    expect(getSettlementError(-450)).toBe('結算金額必須大於 0')
    expect(getSettlementError(Number.NaN)).toBe('結算金額必須大於 0')
  })
})
