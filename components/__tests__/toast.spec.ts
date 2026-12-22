import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import Toast from '../Toast.vue'
import { toastKey, useToast, type ToastMessage } from '@/utils/composable'

let show: ReturnType<typeof useToast>
const mountToast = () => mount(defineComponent({
  setup() {
    show = useToast()
    return () => h(Toast)
  }
}), { global: { provide: { [toastKey]: ref<ToastMessage | null>(null) } } })
let view: ReturnType<typeof mountToast>

beforeEach(() => {
  vi.useFakeTimers()
  view = mountToast()
})
afterEach(() => {
  view.unmount()
  vi.useRealTimers()
})

describe('Toast', () => {
  it.each([
    ['success', 2000], ['info', 2500], ['warning', 3500], ['error', 4000]
  ] as const)('%s 的顯示時間與狀態', async (status, ms) => {
    show(status, '訊息')
    await nextTick()
    expect(view.get('[role="status"]').text()).toBe('訊息')
    expect(view.get('.toast').classes()).toContain(status)
    expect(view.find('svg path').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(ms - 1)
    expect(view.find('.toast').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(1)
    expect(view.find('.toast').exists()).toBe(false)
  })

  it('相同訊息重設計時，僅保留最新一則', async () => {
    show('success', '已儲存')
    await nextTick()
    const first = view.get('.toast-body').element
    await vi.advanceTimersByTimeAsync(1600)
    show('success', '已儲存')
    await nextTick()
    await vi.advanceTimersByTimeAsync(500)
    expect(view.get('.toast-body').element).toBe(first)
    show('error', '儲存失敗')
    await nextTick()
    await vi.advanceTimersByTimeAsync(1600)
    expect(view.findAll('.toast')).toHaveLength(1)
    expect(view.text()).toBe('儲存失敗')
  })

  it('上滑 32 px 關閉，短滑不關閉', async () => {
    show('info', '測試')
    await nextTick()
    const body = view.get('.toast-body')
    Object.defineProperty(body.element, 'setPointerCapture', { value: vi.fn() })
    for (const distance of [12, 32]) {
      const pointer = { isPrimary: true, button: 0, pointerId: 1, clientY: 60 }
      await body.trigger('pointerdown', pointer)
      await body.trigger('pointermove', { ...pointer, clientY: 60 - distance })
      await body.trigger('pointerup', { ...pointer, clientY: 60 - distance })
      expect(view.find('.toast').exists()).toBe(distance < 32)
    }
  })
})
