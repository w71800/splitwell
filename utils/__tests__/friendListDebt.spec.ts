import { describe, expect, it } from 'vitest'
import type { Record } from '@/types/types'
import { collectSubjectBalances } from '@/utils/DebtsTracker'
import { friendRelationshipByCurrency } from '@/utils/utils'
import {
  collectFriendListBalances,
  friendListDebtLines
} from '@/utils/friendListDebt'

const me = { id: 'me', displayName: '我', avatar: null }
const friend = { id: 'friend', displayName: '潘威利', avatar: null }
const other = { id: 'other', displayName: '小華', avatar: null }

function bill(input: {
  id: string
  payer: typeof me
  value: number
  currency?: string
  group?: Record['group']
  participants?: Array<typeof me>
}): Record {
  const participants = input.participants ?? [me, friend]
  return {
    id: input.id,
    title: input.id,
    value: input.value,
    currency: input.currency ?? 'TWD',
    fullDate: new Date('2026-03-20'),
    participants,
    divisions: participants.map(person => ({ ...person, value: 1 })),
    payers: { ...input.payer, paid: input.value },
    splitor: 'equal',
    group: input.group ?? null
  }
}

describe('friendListDebt', () => {
  it('列表金額與好友明細頁使用同一套加總', () => {
    const records = [
      bill({ id: 'solo', payer: me, value: 200 }),
      bill({
        id: 'group',
        payer: friend,
        value: 90,
        group: { id: 'g1', name: '聚餐', members: [me, friend] }
      }),
      bill({
        id: 'unrelated',
        payer: me,
        value: 50,
        participants: [me, other]
      })
    ]

    const listBalances = collectFriendListBalances(me.id, records, friend.id)
    const detailBalances = collectSubjectBalances(
      me.id,
      records.filter(record => record.participants.some(participant => participant.id === friend.id)),
      friend.id
    )

    expect(listBalances).toEqual(detailBalances)
    expect(friendListDebtLines(listBalances)).toEqual([
      { text: '應收 NT$55', payable: false, settled: false }
    ])
    expect(friendRelationshipByCurrency(detailBalances, friend.displayName).lines).toEqual([
      { text: '你應收潘威利', amountText: 'NT$55', payable: false }
    ])
  })

  it('同方向多幣別以 + 串接，應收與應付分開列出', () => {
    expect(friendListDebtLines([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: 3000 }
    ])).toEqual([
      { text: '應收 NT$500 + ¥3,000', payable: false, settled: false }
    ])

    expect(friendListDebtLines([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: -3000 }
    ])).toEqual([
      { text: '應收 NT$500', payable: false, settled: false },
      { text: '應付 ¥3,000', payable: true, settled: false }
    ])
  })

  it('全部結清才顯示無欠款', () => {
    expect(friendListDebtLines([
      { currency: 'TWD', value: 0.04 },
      { currency: 'JPY', value: -0.02 }
    ])).toEqual([
      { text: '無欠款', payable: false, settled: true }
    ])
  })
})
