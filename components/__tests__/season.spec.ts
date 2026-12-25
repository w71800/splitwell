import { describe, expect, it, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { isChristmas, themeChoice, snowEnabled, celebration, celebrateSettlement, useSeasonSettings } from '@/composables/season'
import { toastKey, type ToastMessage } from '@/utils/composable'
import UiIcon from '../UiIcon.vue'
import BrandMark from '../BrandMark.vue'
import SeasonSettings from '../SeasonSettings.vue'
import SeasonNavSnow from '../SeasonNavSnow.vue'
import SeasonSnowman from '../SeasonSnowman.vue'
import SeasonSnow from '../SeasonSnow.vue'
import Toast from '../Toast.vue'

afterEach(() => {
  themeChoice.value = 'auto'
  snowEnabled.value = true
  localStorage.clear()
  vi.useRealTimers()
})

describe('北歐森林聖誕', () => {
  it('導覽積雪跨頁保留，只有主分頁會出現雪人', async () => {
    themeChoice.value = 'christmas'
    snowEnabled.value = false
    const view = mount(SeasonNavSnow, { props: { snowman: false } })
    expect(view.findAll('svg')).toHaveLength(2)
    expect(view.find('img').exists()).toBe(false)
    await view.setProps({ snowman: true })
    expect(view.find('img.docked').exists()).toBe(true)
    themeChoice.value = 'classic'
    await nextTick()
    expect(view.find('.snow-bank').exists()).toBe(false)
    view.unmount()
  })

  it('雪人只在聖誕主題顯示，關閉飄雪仍保留裝飾', async () => {
    themeChoice.value = 'christmas'
    snowEnabled.value = false
    const view = mount(SeasonSnowman)
    expect(view.get('img').attributes('src')).toBe('/brand/christmas/snowman.svg')
    expect(view.get('img').attributes('aria-hidden')).toBe('true')
    themeChoice.value = 'classic'
    await nextTick()
    expect(view.find('img').exists()).toBe(false)
    view.unmount()
  })

  it('自動鎖定配色，手動選聖誕才可切換列表飄雪', async () => {
    const view = mount(SeasonSettings)
    const list = mount(SeasonSnow, { props: { ledger: true } })
    const [auto, manual] = view.findAll('.modes button')
    const [classic, winter] = view.findAll('.themes button')
    expect(classic.element.hasAttribute('disabled')).toBe(true)
    expect(winter.element.hasAttribute('disabled')).toBe(true)
    await manual.trigger('click')
    await classic.trigger('click')
    expect(view.find('[role=switch]').exists()).toBe(false)
    await winter.trigger('click')
    expect(themeChoice.value).toBe('christmas')
    expect(list.find('.ledger i').exists()).toBe(true)
    await view.get('[role=switch]').trigger('click')
    expect(list.find('i').exists()).toBe(false)
    await auto.trigger('click')
    expect(themeChoice.value).toBe('auto')
    view.unmount()
    list.unmount()
  })

  it('每年 12/1 起至 12/26 當地時間結束，允許覆寫', () => {
    expect(isChristmas('auto', new Date(2026, 10, 30, 23, 59))).toBe(false)
    expect(isChristmas('auto', new Date(2026, 11, 1))).toBe(true)
    expect(isChristmas('auto', new Date(2026, 11, 26, 23, 59))).toBe(true)
    expect(isChristmas('auto', new Date(2026, 11, 27))).toBe(false)
    expect(isChristmas('auto', new Date(2027, 11, 1))).toBe(true)
    expect(isChristmas('classic', new Date(2026, 11, 25))).toBe(false)
    expect(isChristmas('christmas', new Date(2027, 0, 1))).toBe(true)
  })

  it('午夜自動切換，重掛時保留本機設定', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 26, 23, 59, 59))
    const app = { setup() { useSeasonSettings(); return () => null } }
    const first = mount(app)
    expect(document.documentElement.dataset.season).toBe('christmas')
    await vi.advanceTimersByTimeAsync(1000)
    expect(document.documentElement.dataset.season).toBeUndefined()
    themeChoice.value = 'christmas'
    snowEnabled.value = false
    await nextTick()
    first.unmount()
    themeChoice.value = 'auto'
    snowEnabled.value = true
    const second = mount(app)
    expect(themeChoice.value).toBe('christmas')
    expect(snowEnabled.value).toBe(false)
    second.unmount()
  })

  it('三顆星在旋轉群組外，帳本維持原樣', async () => {
    themeChoice.value = 'christmas'
    const logo = mount(BrandMark, { props: { mode: 'loading' } })
    expect(logo.get('svg > g.hat-lift > image.hat').attributes('href')).toContain('hat.svg')
    expect(logo.find('.contact').exists()).toBe(true)
    expect(logo.findAll('image.star')).toHaveLength(3)
    expect(logo.findAll('.halves image, .hat-lift .star')).toHaveLength(0)
    const icon = mount(UiIcon, { props: { name: 'wallet', festive: true } })
    expect(icon.find('image').exists()).toBe(false)
    await icon.setProps({ name: 'members' })
    expect(icon.get('image').attributes('href')).toContain('antlers.svg')
    await icon.setProps({ name: 'group' })
    expect(icon.get('image').attributes('href')).toContain('hat.svg')
    await icon.setProps({ name: 'receipt' })
    expect(icon.get('image').attributes('href')).toContain('holly.svg')
    themeChoice.value = 'classic'
    await nextTick()
    expect(icon.find('image').exists()).toBe(false)
    expect(logo.find('image').exists()).toBe(false)
    icon.unmount()
    logo.unmount()
  })

  it('主分頁整欄飄雪隨主題與飄雪偏好即時切換', async () => {
    themeChoice.value = 'classic'
    const view = mount(SeasonSnow, { props: { ledger: true } })
    expect(view.find('.snow').exists()).toBe(false)
    themeChoice.value = 'christmas'
    await nextTick()
    expect(view.get('.snow.ledger').attributes('aria-hidden')).toBe('true')
    snowEnabled.value = false
    await nextTick()
    expect(view.find('.snow').exists()).toBe(false)
    snowEnabled.value = true
    await nextTick()
    expect(view.findAll('.field')).toHaveLength(1)
    view.unmount()
  })

  it('雪可關閉，經典模式不發射彩紙', async () => {
    themeChoice.value = 'christmas'
    const snow = mount(SeasonSnow)
    expect(snow.find('i').exists()).toBe(true)
    snowEnabled.value = false
    await nextTick()
    expect(snow.find('i').exists()).toBe(false)
    const start = celebration.value
    celebrateSettlement()
    themeChoice.value = 'classic'
    celebrateSettlement()
    expect(celebration.value).toBe(start + 1)
    snow.unmount()
  })

  it('星光只出現在成功卡片的外角', async () => {
    themeChoice.value = 'christmas'
    const toast = ref<ToastMessage | null>({ status: 'success', text: '已新增帳目' })
    const view = mount(Toast, { global: { provide: { [toastKey]: toast } } })
    expect(view.find('.toast-body > .sparkles').exists()).toBe(true)
    expect(view.find('.badge .sparkles').exists()).toBe(false)
    toast.value = { status: 'error', text: '儲存失敗' }
    await nextTick()
    expect(view.find('.sparkles').exists()).toBe(false)
    view.unmount()
  })
})
