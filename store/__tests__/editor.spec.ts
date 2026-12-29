import { createPinia, setActivePinia } from 'pinia'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'
import type { Record as SplitRecord } from '@/types/types'

const you = { id: 'you', displayName: '你', avatar: null, email: 'you@example.com' }
const hua = { id: 'hua', displayName: '小華', avatar: null, email: 'hua@example.com' }
const fang = { id: 'fang', displayName: '小芳', avatar: null, email: 'fang@example.com' }

describe('applyGroupMembers', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const userDataStore = useUserDataStore()
    userDataStore.$patch({
      id: you.id,
      displayName: you.displayName,
      email: you.email,
      avatar: you.avatar
    })
  })

  it('fills participants with the selected group members', () => {
    const editorStore = useEditorStore()
    editorStore.record.participants = [{ ...you, tags: ['午餐'] }]
    editorStore.applyGroupMembers({
      id: 'g1',
      name: '旅行',
      members: [you, hua, fang]
    })

    expect(editorStore.record.participants.map(participant => participant.id)).toEqual(['you', 'hua', 'fang'])
    expect(editorStore.record.participants[0].tags).toEqual(['午餐'])
  })

  it('keeps the current user even if the group payload omitted them', () => {
    const editorStore = useEditorStore()
    editorStore.record.participants = [you]
    editorStore.record.payers = { ...fang, paid: 80 }
    editorStore.applyGroupMembers({
      id: 'g1',
      name: '旅行',
      members: [hua]
    })

    expect(editorStore.record.participants.map(participant => participant.id)).toEqual(['you', 'hua'])
    expect(editorStore.record.payers.id).toBe('you')
  })
})

const equalRecord = (): SplitRecord => ({
  id: 'r-equal',
  title: '午餐',
  value: 100,
  currency: 'TWD',
  fullDate: new Date('2026-03-20'),
  participants: [you, hua],
  divisions: [{ ...you, value: 50 }, { ...hua, value: 50 }],
  payers: { ...you, paid: 100 },
  splitor: 'equal',
  group: null
})

const fixedRecord = (values: [number, number]): SplitRecord => ({
  id: 'r-fixed',
  title: '晚餐',
  value: 100,
  currency: 'TWD',
  fullDate: new Date('2026-03-20'),
  participants: [you, hua],
  divisions: [{ ...you, value: values[0] }, { ...hua, value: values[1] }],
  payers: { ...you, paid: 100 },
  splitor: 'fixed',
  group: null
})

describe('fixed division drafts', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const userDataStore = useUserDataStore()
    userDataStore.$patch({
      id: you.id,
      displayName: you.displayName,
      email: you.email,
      avatar: you.avatar
    })
  })

  it('editing an equal record initializes unused fixed drafts as blank', async () => {
    const editorStore = useEditorStore()
    await editorStore.loadDivisionsMapper(equalRecord())

    expect(editorStore.divisionsMapper.fixed.map(division => division.value)).toEqual(['', ''])
    expect(editorStore.divisionsMapper.equal.map(division => division.value)).toEqual([50, 50])
    expect(editorStore.divisionsMapper.percentage.map(division => division.value)).toEqual(['', ''])
    expect(editorStore.divisionsMapper.ratio.map(division => division.value)).toEqual([0, 0])
  })

  it('editing a fixed record keeps non-zero amounts and treats saved 0 as blank', async () => {
    const editorStore = useEditorStore()
    await editorStore.loadDivisionsMapper(fixedRecord([70, 0]))

    expect(editorStore.divisionsMapper.fixed.map(division => division.value)).toEqual([70, ''])
    expect(editorStore.divisionsMapper.equal.map(division => division.value)).toEqual([0, 0])
  })

  it('saving fixed drafts writes blank fields as 0', async () => {
    const editorStore = useEditorStore()
    editorStore.record = { ...fixedRecord([0, 0]), value: 100 }
    editorStore.currentSplitor = 'Fixed'
    editorStore.divisionsMapper.fixed = [
      { ...you, value: 70 },
      { ...hua, value: '' }
    ]

    expect(editorStore.commitDivisions()).toBe('定值加總要等於總額')

    editorStore.divisionsMapper.fixed = [
      { ...you, value: 70 },
      { ...hua, value: 30 }
    ]
    expect(editorStore.commitDivisions()).toBeNull()
    expect(editorStore.record.divisions.map(division => division.value)).toEqual([70, 30])

    editorStore.record.value = 70
    editorStore.divisionsMapper.fixed = [
      { ...you, value: 70 },
      { ...hua, value: '' }
    ]
    expect(editorStore.commitDivisions()).toBeNull()
    expect(editorStore.record.divisions.map(division => division.value)).toEqual([70, 0])
    expect(editorStore.divisionsMapper.fixed.map(division => division.value)).toEqual([70, ''])
  })
})

const percentageRecord = (values: [number, number]): SplitRecord => ({
  id: 'r-percentage',
  title: '聚餐',
  value: 200,
  currency: 'TWD',
  fullDate: new Date('2026-03-20'),
  participants: [you, hua],
  divisions: [{ ...you, value: values[0] }, { ...hua, value: values[1] }],
  payers: { ...you, paid: 200 },
  splitor: 'percentage',
  group: null
})

describe('percentage division drafts', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const userDataStore = useUserDataStore()
    userDataStore.$patch({
      id: you.id,
      displayName: you.displayName,
      email: you.email,
      avatar: you.avatar
    })
  })

  it('editing a percentage record keeps non-zero percents and treats saved 0 as blank', async () => {
    const editorStore = useEditorStore()
    await editorStore.loadDivisionsMapper(percentageRecord([70, 0]))

    expect(editorStore.divisionsMapper.percentage.map(division => division.value)).toEqual([70, ''])
    expect(editorStore.divisionsMapper.equal.map(division => division.value)).toEqual([0, 0])
    expect(editorStore.divisionsMapper.ratio.map(division => division.value)).toEqual([0, 0])
    expect(editorStore.divisionsMapper.fixed.map(division => division.value)).toEqual(['', ''])
  })

  it('saving percentage drafts writes blank fields as 0 without rounding percents', async () => {
    const editorStore = useEditorStore()
    editorStore.record = percentageRecord([0, 0])
    editorStore.currentSplitor = 'Percentage'
    editorStore.divisionsMapper.percentage = [
      { ...you, value: 70 },
      { ...hua, value: '' }
    ]

    expect(editorStore.commitDivisions()).toBe('百分比加總要等於 100%')

    editorStore.divisionsMapper.percentage = [
      { ...you, value: 33.33 },
      { ...hua, value: 66.67 }
    ]
    expect(editorStore.commitDivisions()).toBeNull()
    expect(editorStore.record.divisions.map(division => division.value)).toEqual([33.33, 66.67])

    editorStore.divisionsMapper.percentage = [
      { ...you, value: 100 },
      { ...hua, value: '' }
    ]
    expect(editorStore.commitDivisions()).toBeNull()
    expect(editorStore.record.divisions.map(division => division.value)).toEqual([100, 0])
    expect(editorStore.divisionsMapper.percentage.map(division => division.value)).toEqual([100, ''])
  })
})
