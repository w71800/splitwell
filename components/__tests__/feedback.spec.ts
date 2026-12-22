import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FeedbackDialog from '../FeedbackDialog.vue'
import { askUser, showNotice, finishDialog } from '@/utils/feedback'

const options = { title: '刪除帳目？', message: '晚餐 · $350', icon: 'trash', action: '刪除帳目', tone: 'danger' } as const
const setup = () => mount(FeedbackDialog, { attachTo: document.body })
let view: ReturnType<typeof setup>

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  view = setup()
  const dialog = view.get('dialog').element as HTMLDialogElement
  dialog.showModal = () => { dialog.open = true }
  dialog.close = () => { dialog.open = false }
})
afterEach(() => {
  view.unmount()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('操作確認', () => {
  it('只接受一次，並拒絕同時觸發的第二次操作', async () => {
    const answer = askUser(options)
    await expect(askUser(options)).resolves.toBe(false)
    expect(view.get('p').text()).toBe(options.message)
    expect(view.get('.cancel').attributes('autofocus')).toBeDefined()
    await view.get('.action').trigger('click')
    await expect(answer).resolves.toBe(true)
  })

  it.each([['.cancel', 'click'], ['dialog', 'click'], ['dialog', 'cancel']])('取消 %s %s', async (selector, event) => {
    const answer = askUser(options)
    await nextTick()
    await view.get(selector).trigger(event)
    await expect(answer).resolves.toBe(false)
  })

  it('輕拉回彈，超過面板 28% 才關閉', async () => {
    const answer = askUser(options)
    await nextTick()
    const dialog = view.get('dialog').element as HTMLDialogElement
    dialog.style.setProperty('--sheet', '1')
    const header = view.get('header')
    Object.defineProperty(header.element, 'setPointerCapture', { value: vi.fn() })
    Object.defineProperty(view.get('section').element, 'offsetHeight', { value: 400 })
    for (const distance of [80, 140]) {
      const pointer = { pointerId: 1, button: 0, isPrimary: true, clientY: 0 }
      await header.trigger('pointerdown', pointer)
      await header.trigger('pointermove', { ...pointer, clientY: distance })
      await header.trigger('pointerup', pointer)
      await nextTick()
      expect(dialog.open).toBe(distance === 80)
    }
    await expect(answer).resolves.toBe(false)
  })

  it('提示只顯示一個按鈕，取消舊請求不會執行原操作', async () => {
    const pending = askUser(options)
    await nextTick()
    finishDialog()
    await expect(pending).resolves.toBe(false)
    const notice = showNotice({ ...options, title: '登入已過期', action: '重新登入' })
    await nextTick()
    expect(view.findAll('button')).toHaveLength(1)
    await view.get('button').trigger('click')
    await expect(notice).resolves.toBe(true)
  })
})
