import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick } from 'vue'
import SearchInput from '@/components/SearchInput.vue'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import type { Record as SplitRecord } from '@/types/types'

const you = { id: 'you', displayName: '你', avatar: null }

function makeRecord(tags: string[]): SplitRecord {
  return {
    id: 'r1',
    title: '午餐',
    value: 100,
    currency: 'TWD',
    fullDate: new Date('2026-03-15'),
    participants: [{ ...you, tags }],
    divisions: [{ ...you, value: 100 }],
    payers: { ...you, paid: 100 },
    splitor: 'equal',
    group: null
  }
}

describe('SearchInput', () => {
  let pinia: Pinia
  let wrapper: VueWrapper | null = null

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    useUserDataStore().id = 'you'
    useRecordsStore().records = [makeRecord(['聚餐', '交通'])]
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    document.body.innerHTML = ''
  })

  function mountSearch(props: { searchText?: string, activeTags?: string[] } = {}) {
    wrapper = mount(SearchInput, {
      attachTo: document.body,
      props: {
        searchText: props.searchText ?? '',
        activeTags: props.activeTags ?? []
      },
      global: { plugins: [pinia] }
    })
    return wrapper
  }

  it('預設收合搜尋框，標籤列仍顯示', () => {
    const view = mountSearch()
    expect(view.get('.search-toggle').attributes('aria-label')).toBe('搜尋帳目')
    expect(view.get('.search-bar').classes()).not.toContain('open')
    expect(view.text()).toContain('標籤：')
    expect(view.text()).toContain('聚餐')
    expect(view.text()).toContain('交通')
  })

  it('沒有標籤時仍顯示搜尋按鈕', () => {
    useRecordsStore().records = [makeRecord([])]
    const view = mountSearch()
    expect(view.find('.tags').exists()).toBe(false)
    expect(view.get('.search-toggle').attributes('aria-label')).toBe('搜尋帳目')
  })

  it('點擊放大鏡後展開並聚焦輸入框', async () => {
    const view = mountSearch()
    await view.get('.search-toggle').trigger('click')
    await nextTick()
    expect(view.get('.search-bar').classes()).toContain('open')
    expect(view.find('.search-toggle').exists()).toBe(false)
    expect(document.activeElement).toBe(view.get('input').element)
  })

  it('關閉搜尋會清除文字，已選標籤保留', async () => {
    const view = mountSearch({ searchText: '午餐', activeTags: ['聚餐'] })
    expect(view.get('.search-bar').classes()).toContain('open')
    await view.get('.close').trigger('click')
    expect(view.emitted('update:searchText')?.at(-1)).toEqual([''])
    expect(view.emitted('update:activeTags')).toBeUndefined()
    expect(view.get('.search-bar').classes()).not.toContain('open')
    expect(view.get('.tag.active').text()).toBe('聚餐')
  })

  it('已有搜尋文字時維持展開', () => {
    const view = mountSearch({ searchText: '電影' })
    expect(view.get('.search-bar').classes()).toContain('open')
    expect((view.get('input').element as HTMLInputElement).value).toBe('電影')
  })
})
