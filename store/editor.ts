import { defineStore } from 'pinia'
import type { Record, Division, DivisionDraft, Group, Participant } from '@/types/types'
import { coerceDivisionAmount, normalizeRecordMoney, roundMoney, toBlankZeroEditorValue } from '@/utils/money'
import { getSplitError } from '@/utils/utils'
import { useUserDataStore } from '@/store/userData'
import { v4 as uuidv4 } from 'uuid'
import { deepClone } from '@/utils/clone'

interface DivisionMapper {
  equal: Division[];
  fixed: DivisionDraft[];
  percentage: DivisionDraft[];
  ratio: Division[];
}

const createEmptyRecord = (): Record => {
  const userDataStore = useUserDataStore()
  const userData = deepClone(userDataStore.$state)


  return {
    id: uuidv4(),
    title: '',
    value: null,
    currency: 'TWD',
    fullDate: new Date(),
    participants: [ userData ],
    divisions: [ { ...userData, value: 0 } ],
    payers: { ...userData, paid: 0 },
    splitor: 'equal',
    group: null
  }
}

const toBlankZeroDraftDivisions = (divisions: Array<Division | DivisionDraft>): DivisionDraft[] => {
  return divisions.map(division => ({ ...division, value: toBlankZeroEditorValue(division.value) }))
}

const coerceDraftDivisions = (divisions: DivisionDraft[]): Division[] => {
  return divisions.map(division => ({ ...division, value: coerceDivisionAmount(division.value) }))
}

// 根據 record 內的 divisions 初始化 divisionMapper。平均／比例維持 value 0；定值與百分比未使用或已存 0 時改為空白。這部分還要考慮擴充新的分擔方法
const initializeDivisionMapper = (record: Record | null = null): DivisionMapper => {
  const userDataStore = useUserDataStore()
  const userData = userDataStore.$state
  const emptyDivisions = record?.divisions.map(division => ({ ...division, value: 0 })) || []
  const emptyDraftDivisions: DivisionDraft[] = record?.divisions.map(division => ({ ...division, value: '' })) || []
  const splitors = [ 'equal', 'fixed', 'percentage', 'ratio' ] as const
  
  // 根據有的 splitors 生成 divisionMapper
  const generateDivisionMapper = (splitor: string | null): DivisionMapper => {
    return splitors.reduce((acc, curr) => {
      if (curr === splitor) {
        if (curr === 'fixed') acc.fixed = toBlankZeroDraftDivisions(record!.divisions)
        else if (curr === 'percentage') acc.percentage = toBlankZeroDraftDivisions(record!.divisions)
        else acc[curr] = record!.divisions
      } else if (curr === 'fixed') {
        acc.fixed = emptyDraftDivisions
      } else if (curr === 'percentage') {
        acc.percentage = emptyDraftDivisions
      } else {
        acc[curr] = emptyDivisions
      }
      return acc
    }, {} as DivisionMapper)
  }
  switch (record?.splitor) {
    case 'equal':
      return generateDivisionMapper('equal')

    case 'fixed':
      return generateDivisionMapper('fixed')

    case 'percentage':
      return generateDivisionMapper('percentage')

    case 'ratio':
      return generateDivisionMapper('ratio')

    default:
      return generateDivisionMapper(null)
  }
}

export const useEditorStore = defineStore('editor', {
  state: () => ({
    record: createEmptyRecord() as Record,
    divisionsMapper: initializeDivisionMapper(),
    currentSplitor: 'Equal',
    editorMode: 'add',
    isInitialized: false,
    isEditorShowing: false,
    isEditorScrolled: false
  }),
  actions: {
    // 編輯器一律改副本，取消或送出失敗時，帳目列表不會被改到
    setRecord(record: Record | null = null) {
      this.record = record
        ? normalizeRecordMoney(deepClone(record))
        : createEmptyRecord()
    },
    saveDivisions() {
      const splitor = this.currentSplitor.toLowerCase() as keyof DivisionMapper
      if (splitor === 'fixed') this.record.divisions = coerceDraftDivisions(this.divisionsMapper.fixed)
      else if (splitor === 'percentage') this.record.divisions = coerceDraftDivisions(this.divisionsMapper.percentage)
      else this.record.divisions = this.divisionsMapper[splitor]
      this.record.splitor = splitor
    },
    commitDivisions() {
      const splitor = this.currentSplitor.toLowerCase() as keyof DivisionMapper
      const error = getSplitError({
        value: this.record.value,
        splitor,
        divisions: this.divisionsMapper[splitor] ?? []
      })
      if (error) return error
      this.saveDivisions()
      return null
    },
    prepareRecordForSubmit() {
      this.record = normalizeRecordMoney({
        ...this.record,
        currency: this.record.currency,
        value: this.record.value == null ? this.record.value : roundMoney(Number(this.record.value)),
        payers: {
          ...this.record.payers,
          paid: roundMoney(Number(this.record.payers.paid))
        }
      })
      if (this.record.isSettlement) return null
      const hasShare = (divisions: { value: number | '' }[]) => divisions.some(division => Number(division.value) > 0)
      const equalDraft = this.divisionsMapper.equal ?? []
      if (this.record.splitor === 'equal' && !hasShare(this.record.divisions) && hasShare(equalDraft)) {
        this.record.divisions = equalDraft
        this.record.splitor = 'equal'
        return null
      }
      const error = getSplitError({
        value: this.record.value,
        splitor: this.record.splitor,
        divisions: this.record.divisions
      })
      if (!error) return null
      const mode = this.record.splitor
      if (mode === 'fixed') {
        this.divisionsMapper.fixed = toBlankZeroDraftDivisions(this.record.divisions)
      } else if (mode === 'percentage') {
        this.divisionsMapper.percentage = toBlankZeroDraftDivisions(this.record.divisions)
      } else {
        this.divisionsMapper[mode] = this.record.divisions.map(division => ({ ...division }))
      }
      this.currentSplitor = mode.charAt(0).toUpperCase() + mode.slice(1)
      return error
    },
    async loadDivisionsMapper(record: Record | null = null) {
      try {
        this.divisionsMapper = await initializeDivisionMapper(record)
        return true
      } catch (error) {
        console.error(error)
        return false
      }
    },
    async initializeEditor() {
      await this.loadDivisionsMapper()
      this.setRecord()
      this.isInitialized = true
    },
    openEditor(record: Record | null = null) {
      this.setRecord(record)
      this.isEditorShowing = true
    },
    applyGroupMembers(group: Group) {
      const userDataStore = useUserDataStore()
      const selfId = userDataStore.id
      const previous = this.record.participants
      const tagsById = new Map(previous.map(participant => [participant.id, participant.tags]))
      const members = [...(group.members ?? [])]
      if (!members.some(member => member.id === selfId)) {
        const self = previous.find(participant => participant.id === selfId) ?? userDataStore.$state
        members.unshift(self)
      }
      this.record.participants = members.map((member): Participant => ({
        id: member.id,
        displayName: member.displayName,
        email: member.email,
        avatar: member.avatar,
        tags: tagsById.get(member.id) ?? []
      }))
      if (!this.record.participants.some(participant => participant.id === this.record.payers.id)) {
        const self = this.record.participants.find(participant => participant.id === selfId)
        if (self) this.record.payers = { ...self, paid: this.record.payers.paid }
      }
    }
  }
})