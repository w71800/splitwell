import { describe, expect, it } from 'vitest'
import DebtsTracker from '@/utils/DebtsTracker'
import { friendRelationship } from '@/utils/utils'
import type { Record } from '@/types/types'

const me = { id: 'me', displayName: '我', avatar: null }
const friend = { id: 'friend', displayName: '潘威利', avatar: null }

function sharedRecord(payer: typeof me, value: number): Record {
  return {
    id: `record-${payer.id}-${value}`,
    title: '測試',
    value,
    currency: 'TWD',
    fullDate: new Date('2026-03-20'),
    participants: [me, friend],
    divisions: [
      { ...me, value: 1 },
      { ...friend, value: 1 }
    ],
    payers: { ...payer, paid: value },
    splitor: 'equal',
    group: null
  }
}

function net(records: Record[]) {
  return records.reduce((sum, record) => sum + new DebtsTracker(me.id, record).getBalance(friend.id), 0)
}

describe('friendRelationship', () => {
  it('says I owe the friend when they paid the shared bill', () => {
    const summary = friendRelationship(net([sharedRecord(friend, 222)]), '潘威利')
    expect(summary).toEqual({ text: '你應付潘威利', amount: 111, settled: false })
  })

  it('says the friend owes me when I paid', () => {
    const summary = friendRelationship(net([sharedRecord(me, 222)]), '潘威利')
    expect(summary).toEqual({ text: '你應收潘威利', amount: 111, settled: false })
  })

  it('nets both directions into one relationship', () => {
    const summary = friendRelationship(net([
      sharedRecord(friend, 222),
      sharedRecord(me, 80)
    ]), '潘威利')
    expect(summary.text).toBe('你應付潘威利')
    expect(summary.amount).toBe(71)
    expect(summary.settled).toBe(false)
  })

  it('shows no debt when the balance is cleared', () => {
    expect(friendRelationship(0, '潘威利')).toEqual({
      text: '無欠款',
      amount: null,
      settled: true
    })
  })
})
