import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick } from 'vue'
import ParticipantsList from '@/components/editor/ParticipantsList.vue'
import EditorRight from '@/components/EditorRight.vue'
import Footer from '@/components/editor/Footer.vue'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'

const friend = { id: '2', displayName: '小華', email: 'hua@example.com', avatar: null }

async function clickOutside(pointerType: 'mouse' | 'touch' = 'mouse') {
  // VueUse 會在 click 後用 setTimeout(0) 防止同一次點擊被處理兩次。
  await new Promise(resolve => setTimeout(resolve, 0))
  const pointerDown = new MouseEvent('pointerdown', { bubbles: true, cancelable: true })
  Object.defineProperty(pointerDown, 'pointerType', { value: pointerType })
  document.body.dispatchEvent(pointerDown)
  document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  await nextTick()
}

describe('editor dropdowns', () => {
  let pinia: Pinia
  let wrapper: VueWrapper | null = null

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    const userData = useUserDataStore()
    userData.friends = [friend]
    userData.groups = [{ id: 'g1', name: '旅行', members: [] }]
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    document.body.innerHTML = ''
  })

  function mountList() {
    wrapper = mount(ParticipantsList, {
      attachTo: document.body,
      global: { plugins: [pinia] }
    })
    return wrapper
  }

  function mountPayer() {
    const editorStore = useEditorStore()
    const userData = useUserDataStore()
    editorStore.record.participants = [
      { id: userData.id, displayName: userData.displayName, avatar: userData.avatar },
      friend
    ]
    editorStore.record.payers = {
      id: userData.id,
      displayName: userData.displayName,
      avatar: userData.avatar,
      paid: 0
    }
    wrapper = mount(EditorRight, {
      attachTo: document.body,
      global: {
        plugins: [pinia],
        stubs: {
          Topbar: true,
          Equal: true,
          Fixed: true,
          Ratio: true,
          Percentage: true
        }
      }
    })
    return wrapper
  }

  function mountGroup() {
    wrapper = mount(Footer, {
      attachTo: document.body,
      global: {
        plugins: [pinia],
        stubs: { GroupIcon: true }
      }
    })
    return wrapper
  }

  it('分擔人選單點擊外部會關閉，再點 trigger 仍可開關', async () => {
    const list = mountList()
    await list.get('.participants-list').trigger('click')
    expect(list.get('.recommend-participants').classes()).toContain('active')

    await list.get('.participants-list').trigger('click')
    expect(list.get('.recommend-participants').classes()).not.toContain('active')

    await list.get('.participants-list').trigger('click')
    await clickOutside('touch')
    expect(list.get('.recommend-participants').classes()).not.toContain('active')
  })

  it('點擊候選人新增分擔人時維持選單展開', async () => {
    const list = mountList()
    const editorStore = useEditorStore()
    await list.get('.participants-list').trigger('click')
    const before = editorStore.record.participants.length

    await list.get('.recommend-item').trigger('click')
    await nextTick()

    expect(editorStore.record.participants.length).toBe(before + 1)
    expect(list.get('.recommend-participants').classes()).toContain('active')
  })

  it('點擊分擔人刪除鈕不會冒泡開關選單', async () => {
    const list = mountList()
    const editorStore = useEditorStore()
    editorStore.record.participants.push({ ...friend })
    await nextTick()

    const closedRemoves = list.findAll('.remove')
    await closedRemoves[closedRemoves.length - 1].trigger('click')
    expect(list.get('.recommend-participants').classes()).not.toContain('active')
    expect(editorStore.record.participants.some(participant => participant.id === friend.id)).toBe(false)

    editorStore.record.participants.push({ ...friend })
    await nextTick()
    await list.get('.participants-list').trigger('click')
    expect(list.get('.recommend-participants').classes()).toContain('active')

    const openRemoves = list.findAll('.remove')
    await openRemoves[openRemoves.length - 1].trigger('click')
    expect(list.get('.recommend-participants').classes()).toContain('active')
    expect(editorStore.record.participants.some(participant => participant.id === friend.id)).toBe(false)
  })

  it('付款人選單點擊外部會關閉', async () => {
    const payer = mountPayer()
    await payer.get('.payer').trigger('click')
    expect(payer.find('.recommend-payers').exists()).toBe(true)

    await payer.get('.payer').trigger('click')
    expect(payer.find('.recommend-payers').exists()).toBe(false)

    await payer.get('.payer').trigger('click')
    await clickOutside()
    expect(payer.find('.recommend-payers').exists()).toBe(false)
  })

  it('群組選單點擊外部會關閉', async () => {
    const footer = mountGroup()
    await footer.get('.group').trigger('click')
    expect(footer.find('.recommend-groups').exists()).toBe(true)

    await footer.get('.group').trigger('click')
    expect(footer.find('.recommend-groups').exists()).toBe(false)

    await footer.get('.group').trigger('click')
    await clickOutside('touch')
    expect(footer.find('.recommend-groups').exists()).toBe(false)
  })

  it('編輯器關閉與重新開啟時重設三個下拉選單', async () => {
    const editorStore = useEditorStore()
    const list = mountList()
    await list.get('.participants-list').trigger('click')
    expect(list.get('.recommend-participants').classes()).toContain('active')

    editorStore.isEditorShowing = true
    await nextTick()
    editorStore.isEditorShowing = false
    await nextTick()
    expect(list.get('.recommend-participants').classes()).not.toContain('active')

    await list.get('.participants-list').trigger('click')
    editorStore.isEditorShowing = true
    await nextTick()
    expect(list.get('.recommend-participants').classes()).not.toContain('active')
    list.unmount()

    const payer = mountPayer()
    editorStore.isEditorShowing = true
    await nextTick()
    await payer.get('.payer').trigger('click')
    expect(payer.find('.recommend-payers').exists()).toBe(true)
    editorStore.isEditorShowing = false
    await nextTick()
    expect(payer.find('.recommend-payers').exists()).toBe(false)

    await payer.get('.payer').trigger('click')
    editorStore.isEditorShowing = true
    await nextTick()
    expect(payer.find('.recommend-payers').exists()).toBe(false)
    payer.unmount()

    const footer = mountGroup()
    editorStore.isEditorShowing = true
    await nextTick()
    await footer.get('.group').trigger('click')
    expect(footer.find('.recommend-groups').exists()).toBe(true)
    editorStore.isEditorShowing = false
    await nextTick()
    expect(footer.find('.recommend-groups').exists()).toBe(false)

    await footer.get('.group').trigger('click')
    editorStore.isEditorShowing = true
    await nextTick()
    expect(footer.find('.recommend-groups').exists()).toBe(false)
  })
})
