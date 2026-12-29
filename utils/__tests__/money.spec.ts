import { describe, expect, it } from 'vitest'
import {
  coerceDivisionAmount,
  formatTwd,
  normalizeRecordInputMoney,
  normalizeRecordMoney,
  roundMoney,
  splitByLargestRemainder,
  sumMoney,
  toBlankZeroEditorValue
} from '@/utils/money'

describe('roundMoney', () => {
  it('四捨五入到小數點後 1 位', () => {
    expect(roundMoney(66.64)).toBe(66.6)
    expect(roundMoney(66.65)).toBe(66.7)
    expect(roundMoney(200)).toBe(200)
    expect(roundMoney(275.5)).toBe(275.5)
  })

  it('負數採對稱進位，.5 遠離 0', () => {
    expect(roundMoney(-66.65)).toBe(-66.7)
    expect(roundMoney(-66.64)).toBe(-66.6)
    expect(roundMoney(-1.25)).toBe(-1.3)
    expect(Math.round(-1.25 * 10) / 10).toBe(-1.2)
  })
})

describe('formatTwd', () => {
  it('整數不補 .0，有效一位小數保留', () => {
    expect(formatTwd(200)).toBe('200')
    expect(formatTwd(275.5)).toBe('275.5')
    expect(formatTwd(66.66666666666667)).toBe('66.7')
    expect(formatTwd(133.33333333333331)).toBe('133.3')
  })
})

describe('splitByLargestRemainder', () => {
  it('200 三人平分時由付款人吸收尾差', () => {
    expect(splitByLargestRemainder(200, [1, 1, 1], 0)).toEqual([66.6, 66.7, 66.7])
  })

  it('餘數不同時把 0.1 補給餘數較大的人', () => {
    const shares = splitByLargestRemainder(100, [1, 1, 1], 0)
    expect(sumMoney(shares)).toBe(100)
    expect(shares).toEqual([33.3, 33.4, 33.3])
  })

  it('付款人不在分攤名單時，依原始順序打破平手', () => {
    expect(splitByLargestRemainder(200, [1, 1, 1], null)).toEqual([66.7, 66.7, 66.6])
  })
})

describe('normalize money fields', () => {
  it('讀取舊結算時把金額收到 1 位小數', () => {
    const normalized = normalizeRecordMoney({
      value: 133.33333333333331,
      splitor: 'fixed',
      isSettlement: true,
      payers: { paid: 0 },
      divisions: [{ value: 133.33333333333331 }, { value: -133.33333333333331 }]
    })

    expect(normalized.value).toBe(133.3)
    expect(normalized.divisions.map(division => division.value)).toEqual([133.3, -133.3])
  })

  it('正規化時保留 createdAt', () => {
    const normalized = normalizeRecordMoney({
      value: 10,
      splitor: 'equal',
      payers: { paid: 10 },
      divisions: [{ value: 10 }],
      createdAt: 1_700_000_000_000
    })

    expect(normalized.createdAt).toBe(1_700_000_000_000)
  })

  it('缺值或異常幣別會正規化成 TWD', () => {
    expect(normalizeRecordMoney({
      value: 10,
      splitor: 'equal',
      currency: '',
      payers: { paid: 10 },
      divisions: [{ value: 10 }]
    }).currency).toBe('TWD')
    expect(normalizeRecordMoney({
      value: 10,
      splitor: 'equal',
      currency: 'EUR',
      payers: { paid: 10 },
      divisions: [{ value: 10 }]
    }).currency).toBe('TWD')
    expect(normalizeRecordInputMoney({
      value: 10,
      splitor: 'equal',
      currency: 'jpy',
      payers: [{ paid: 10 }],
      divisions: [{ value: 10 }]
    }).currency).toBe('JPY')
  })

  it('存檔時四捨五入總額、付款與固定分攤', () => {
    const normalized = normalizeRecordInputMoney({
      value: 200.16,
      splitor: 'fixed',
      payers: [{ paid: 200.16 }],
      divisions: [{ value: 66.66 }, { value: 133.5 }]
    })

    expect(normalized.value).toBe(200.2)
    expect(normalized.payers[0].paid).toBe(200.2)
    expect(normalized.divisions.map(division => division.value)).toEqual([66.7, 133.5])
  })

  it('定值空白欄位在正規化時視為 0', () => {
    const normalized = normalizeRecordMoney({
      value: 70,
      splitor: 'fixed',
      payers: { paid: 70 },
      divisions: [{ value: 70 }, { value: '' }]
    })
    const input = normalizeRecordInputMoney({
      value: 70,
      splitor: 'fixed',
      payers: [{ paid: 70 }],
      divisions: [{ value: 70 }, { value: '' }]
    })

    expect(normalized.divisions.map(division => division.value)).toEqual([70, 0])
    expect(input.divisions.map(division => division.value)).toEqual([70, 0])
  })

  it('百分比空白欄位視為 0，且不套用金額一位小數進位', () => {
    const normalized = normalizeRecordMoney({
      value: 100,
      splitor: 'percentage',
      payers: { paid: 100 },
      divisions: [{ value: 33.33 }, { value: '' }]
    })
    const input = normalizeRecordInputMoney({
      value: 100,
      splitor: 'percentage',
      payers: [{ paid: 100 }],
      divisions: [{ value: 33.33 }, { value: '' }]
    })

    expect(normalized.divisions.map(division => division.value)).toEqual([33.33, 0])
    expect(input.divisions.map(division => division.value)).toEqual([33.33, 0])
  })
})

describe('blank-zero editor amounts', () => {
  it('空白與無效值視為 0，已存 0 在編輯時顯示空白', () => {
    expect(coerceDivisionAmount('')).toBe(0)
    expect(coerceDivisionAmount(null)).toBe(0)
    expect(coerceDivisionAmount(30.5)).toBe(30.5)
    expect(toBlankZeroEditorValue(0)).toBe('')
    expect(toBlankZeroEditorValue('')).toBe('')
    expect(toBlankZeroEditorValue(70)).toBe(70)
    expect(toBlankZeroEditorValue(0.5)).toBe(0.5)
    expect(toBlankZeroEditorValue(33.33)).toBe(33.33)
  })
})
