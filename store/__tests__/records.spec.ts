import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRecordsStore } from '@/store/records'
import type { Record as SplitRecord } from '@/types/types'

const you = { id: 'you', displayName: '你', avatar: null }

function makeRecord(input: {
  id: string
  fullDate: Date
  createdAt?: number
  isSettlement?: boolean
  title?: string
}): SplitRecord {
  return {
    id: input.id,
    title: input.title ?? input.id,
    value: 100,
    currency: 'TWD',
    fullDate: input.fullDate,
    createdAt: input.createdAt,
    participants: [{ ...you }],
    divisions: [{ ...you, value: 100 }],
    payers: { ...you, paid: 100 },
    splitor: 'equal',
    group: null,
    isSettlement: input.isSettlement
  }
}

function ids(records: SplitRecord[]) {
  return records.map(record => record.id)
}

describe('records store order', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('新增當日帳目後排在較舊帳目上方', () => {
    const store = useRecordsStore()
    store.addRecord(makeRecord({
      id: 'older',
      fullDate: new Date('2026-12-20T00:00:00.000Z'),
      createdAt: 10
    }))
    store.addRecord(makeRecord({
      id: 'today',
      fullDate: new Date('2026-12-22T00:00:00.000Z'),
      createdAt: 20
    }))

    expect(ids(store.records)).toEqual(['today', 'older'])
  })

  it('補登舊日期帳目後排在較新帳目下方', () => {
    const store = useRecordsStore()
    store.addRecord(makeRecord({
      id: 'newest',
      fullDate: new Date('2026-12-22T00:00:00.000Z'),
      createdAt: 30
    }))
    store.addRecord(makeRecord({
      id: 'middle',
      fullDate: new Date('2026-12-10T00:00:00.000Z'),
      createdAt: 20
    }))
    store.addRecord(makeRecord({
      id: 'backfill',
      fullDate: new Date('2026-12-01T00:00:00.000Z'),
      createdAt: 99
    }))

    expect(ids(store.records)).toEqual(['newest', 'middle', 'backfill'])
  })

  it('新增結算也依帳目日期排序', () => {
    const store = useRecordsStore()
    store.addRecord(makeRecord({
      id: 'june',
      fullDate: new Date('2026-06-01T00:00:00.000Z'),
      createdAt: 1
    }))
    store.addRecord(makeRecord({
      id: 'january',
      fullDate: new Date('2026-01-01T00:00:00.000Z'),
      createdAt: 2
    }))
    store.addRecord(makeRecord({
      id: 'settlement',
      fullDate: new Date('2026-03-01T00:00:00.000Z'),
      createdAt: 3,
      isSettlement: true
    }))

    expect(ids(store.records)).toEqual(['june', 'settlement', 'january'])
    expect(store.records[1].isSettlement).toBe(true)
  })

  it('修改帳目日期後立即移動到正確位置', () => {
    const store = useRecordsStore()
    store.setRecords([
      makeRecord({
        id: 'later',
        fullDate: new Date('2026-08-20T00:00:00.000Z'),
        createdAt: 2
      }),
      makeRecord({
        id: 'earlier',
        fullDate: new Date('2026-08-10T00:00:00.000Z'),
        createdAt: 1
      })
    ])

    store.updateRecord(makeRecord({
      id: 'later',
      fullDate: new Date('2026-08-01T00:00:00.000Z'),
      createdAt: 2,
      title: '改到更早'
    }))

    expect(ids(store.records)).toEqual(['earlier', 'later'])
    expect(store.records[1].title).toBe('改到更早')
  })

  it('同一帳目日期依 createdAt 由新到舊', () => {
    const store = useRecordsStore()
    const sameDay = new Date('2026-05-01T00:00:00.000Z')
    store.addRecord(makeRecord({ id: 'morning', fullDate: sameDay, createdAt: 100 }))
    store.addRecord(makeRecord({ id: 'evening', fullDate: sameDay, createdAt: 300 }))
    store.addRecord(makeRecord({ id: 'noon', fullDate: sameDay, createdAt: 200 }))

    expect(ids(store.records)).toEqual(['evening', 'noon', 'morning'])
  })

  it('修改日期到同一天時仍依原本 createdAt 排序', () => {
    const store = useRecordsStore()
    store.setRecords([
      makeRecord({
        id: 'kept',
        fullDate: new Date('2026-04-02T00:00:00.000Z'),
        createdAt: 50
      }),
      makeRecord({
        id: 'moved',
        fullDate: new Date('2026-04-08T00:00:00.000Z'),
        createdAt: 10
      })
    ])

    store.updateRecord(makeRecord({
      id: 'moved',
      fullDate: new Date('2026-04-02T00:00:00.000Z'),
      createdAt: 10
    }))

    expect(ids(store.records)).toEqual(['kept', 'moved'])
  })
})
