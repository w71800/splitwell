import { createPinia, setActivePinia } from 'pinia'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'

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
