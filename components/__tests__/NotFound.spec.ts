import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import NotFound from '@/components/NotFound.vue'

describe('NotFound', () => {
  it('找不到帳目時顯示 404 與返回總表，且不渲染原始 ID', () => {
    const wrapper = mount(NotFound, {
      props: { kind: 'record' },
      global: { stubs: { BrandMark: true, UiIcon: true, Button: { template: '<div><slot /></div>' } } }
    })

    expect(wrapper.text()).toContain('404')
    expect(wrapper.text()).toContain('找不到這筆帳目')
    expect(wrapper.text()).toContain('返回帳目總表')
    expect(wrapper.text()).not.toContain('rec-secret-id')
    wrapper.unmount()
  })

  it('不存在的網址回到帳目總表', () => {
    const wrapper = mount(NotFound, {
      props: { kind: 'page' },
      global: { stubs: { BrandMark: true, UiIcon: true, Button: { template: '<div><slot /></div>' } } }
    })

    expect(wrapper.text()).toContain('找不到這個頁面')
    expect(wrapper.text()).toContain('返回帳目總表')
    wrapper.unmount()
  })

  it('載入失敗顯示重試，而不是找不到', () => {
    const wrapper = mount(NotFound, {
      props: { kind: 'load-error' },
      global: { stubs: { BrandMark: true, UiIcon: true, Button: { template: '<div><slot /></div>' } } }
    })

    expect(wrapper.text()).toContain('資料載入失敗')
    expect(wrapper.text()).toContain('重新載入')
    expect(wrapper.text()).not.toContain('404')
    expect(wrapper.text()).not.toContain('找不到')
    wrapper.unmount()
  })
})
