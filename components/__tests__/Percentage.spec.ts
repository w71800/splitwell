import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick } from 'vue'
import Percentage from '@/components/splitors/Percentage.vue'
import { useEditorStore } from '@/store/editor'
import { useUserDataStore } from '@/store/userData'

const you = { id: 'you', displayName: '你', avatar: null, email: 'you@example.com' }
const hua = { id: 'hua', displayName: '小華', avatar: null, email: 'hua@example.com' }

describe('Percentage splitor', () => {
  let pinia: Pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    const userDataStore = useUserDataStore()
    userDataStore.$patch({
      id: you.id,
      displayName: you.displayName,
      email: you.email,
      avatar: you.avatar
    })
  })

  function mountPercentage() {
    const editorStore = useEditorStore()
    editorStore.record.participants = [you, hua]
    editorStore.record.value = 200
    editorStore.record.currency = 'TWD'
    editorStore.divisionsMapper.percentage = [
      { ...you, value: '' },
      { ...hua, value: '' }
    ]
    return {
      editorStore,
      wrapper: mount(Percentage, {
        global: { plugins: [pinia] }
      })
    }
  }

  it('renders blank percent inputs without a placeholder', () => {
    const { wrapper } = mountPercentage()
    const inputs = wrapper.findAll('input[type="number"]')

    expect(inputs).toHaveLength(2)
    expect(inputs[0].attributes('placeholder')).toBeUndefined()
    expect((inputs[0].element as HTMLInputElement).value).toBe('')
    expect(wrapper.text()).toContain('%')
    expect(wrapper.text()).toContain('已分配')
    expect(wrapper.text()).toContain('0%')
    expect(wrapper.text()).toContain('NT$0')
  })

  it('treats blank fields as 0 and keeps typed decimal percents while editing', async () => {
    const { editorStore, wrapper } = mountPercentage()
    const inputs = wrapper.findAll('input[type="number"]')

    await inputs[0].setValue('33.33')
    await nextTick()
    expect((inputs[0].element as HTMLInputElement).value).toBe('33.33')
    expect(editorStore.divisionsMapper.percentage[0].value).toBe(33.33)
    expect(wrapper.text()).toContain('33.33%')

    await inputs[0].setValue('')
    await nextTick()
    expect((inputs[0].element as HTMLInputElement).value).toBe('')
    expect(editorStore.divisionsMapper.percentage[0].value).toBe('')
    expect(wrapper.text()).toContain('0%')
  })

  it('resets drafts to blank when participants or total change', async () => {
    const { editorStore, wrapper } = mountPercentage()
    editorStore.divisionsMapper.percentage = [
      { ...you, value: 40 },
      { ...hua, value: 60 }
    ]
    await nextTick()

    editorStore.record.value = 80
    await nextTick()

    expect(editorStore.divisionsMapper.percentage.map(division => division.value)).toEqual(['', ''])
    const inputs = wrapper.findAll('input[type="number"]')
    expect((inputs[0].element as HTMLInputElement).value).toBe('')
    expect((inputs[1].element as HTMLInputElement).value).toBe('')
  })
})
