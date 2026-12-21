import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { deepClone } from '@/utils/clone'

describe('deepClone', () => {
  it('copies nested objects, arrays and dates', () => {
    const source = {
      title: '晚餐',
      fullDate: new Date('2026-12-21T12:00:00Z'),
      participants: [{ id: 'a', tags: ['食物'] }],
      payers: { id: 'a', paid: 300 }
    }
    const copy = deepClone(source)

    expect(copy).toEqual(source)
    expect(copy.fullDate).not.toBe(source.fullDate)
    expect(copy.fullDate.getTime()).toBe(source.fullDate.getTime())
    expect(copy.participants[0]).not.toBe(source.participants[0])
    expect(copy.participants[0].tags).not.toBe(source.participants[0].tags)
    expect(copy.payers).not.toBe(source.payers)
  })

  it('unwraps reactive proxies, including ones nested in plain arrays', () => {
    const user = reactive({ id: 'a', displayName: '小明' })
    const source = { participants: [user] }

    expect(() => structuredClone(source)).toThrow()
    const copy = deepClone(source)
    copy.participants[0].displayName = '改名'

    expect(user.displayName).toBe('小明')
  })

  it('keeps edits on the copy away from the source', () => {
    const source = reactive({ divisions: [{ id: 'a', value: 100 }] })
    const copy = deepClone(source)
    copy.divisions[0].value = 999

    expect(source.divisions[0].value).toBe(100)
  })
})
