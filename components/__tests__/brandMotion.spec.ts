import { themeChoice } from '@/composables/season'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BrandMark from '../BrandMark.vue'
import Loading from '../Loading.vue'

afterEach(() => {
  themeChoice.value = 'auto'
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('brand motion', () => {
  it('skips short loads, cancels stale timers and exits mid-cycle', async () => {
    vi.useFakeTimers()
    const view = mount(Loading, { props: { active: true }, global: { components: { BrandMark } } })
    await vi.advanceTimersByTimeAsync(150)
    await view.setProps({ active: false })
    await view.setProps({ active: true })
    await vi.advanceTimersByTimeAsync(179)
    expect(view.find('[role="status"]').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(view.get('[role="status"]').text()).toBe('載入中')
    expect(view.findAll('svg.rotating path')).toHaveLength(2)
    await view.setProps({ active: false })
    expect(view.find('[role="status"]').exists()).toBe(false)
    view.unmount()
  })

  it('plays both halves once on entry, ignores overlap and respects reduced motion', () => {
    themeChoice.value = 'classic'
    const animate = vi.fn()
    let playing = false
    let enabled = true
    vi.stubGlobal('matchMedia', () => ({ matches: enabled }))
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as DOMRectList)
    const old = Object.getOwnPropertyDescriptors(SVGElement.prototype)
    Object.assign(SVGElement.prototype, { animate, getAnimations: () => playing ? [{}] : [] })
    try {
      const view = mount(BrandMark, { props: { mode: 'nav' } })
      expect(animate).toHaveBeenCalledTimes(2)
      playing = true
      view.vm.play()
      expect(animate).toHaveBeenCalledTimes(2)
      playing = false
      view.vm.play()
      expect(animate).toHaveBeenCalledTimes(4)
      enabled = false
      view.vm.play()
      expect(animate).toHaveBeenCalledTimes(4)
      view.unmount()
    } finally {
      for (const key of ['animate', 'getAnimations']) {
        Reflect.deleteProperty(SVGElement.prototype, key)
        if (old[key]) Object.defineProperty(SVGElement.prototype, key, old[key])
      }
    }
  })
})
