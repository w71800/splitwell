import { describe, expect, it } from 'vitest'
import {
  formatCurrencyAmounts,
  formatDirectedBalances,
  formatMoney,
  isSupportedCurrencyInput,
  normalizeCurrency
} from '@/utils/currency'

describe('currency', () => {
  it('缺值、空白或未知幣別視為 TWD', () => {
    expect(normalizeCurrency(undefined)).toBe('TWD')
    expect(normalizeCurrency('')).toBe('TWD')
    expect(normalizeCurrency('EUR')).toBe('TWD')
    expect(normalizeCurrency('jpy')).toBe('JPY')
    expect(normalizeCurrency('usd')).toBe('USD')
  })

  it('寫入時只接受三種幣別或空值', () => {
    expect(isSupportedCurrencyInput('TWD')).toBe(true)
    expect(isSupportedCurrencyInput('JPY')).toBe(true)
    expect(isSupportedCurrencyInput('USD')).toBe(true)
    expect(isSupportedCurrencyInput('')).toBe(true)
    expect(isSupportedCurrencyInput(undefined)).toBe(true)
    expect(isSupportedCurrencyInput('EUR')).toBe(false)
    expect(isSupportedCurrencyInput('NTD')).toBe(false)
  })

  it('以短符號顯示金額，整數不補 .0', () => {
    expect(formatMoney(500, 'TWD')).toBe('NT$500')
    expect(formatMoney(3000, 'JPY')).toBe('¥3,000')
    expect(formatMoney(20, 'USD')).toBe('US$20')
    expect(formatMoney(20.5, 'USD')).toBe('US$20.5')
    expect(formatMoney(-12.3, 'TWD')).toBe('-NT$12.3')
  })

  it('同方向多幣別以 + 串接', () => {
    expect(formatCurrencyAmounts([
      { currency: 'TWD', amount: 500 },
      { currency: 'JPY', amount: 3000 }
    ])).toBe('NT$500 + ¥3,000')
  })

  it('不同方向的幣別分開列出應收與應付', () => {
    expect(formatDirectedBalances([
      { currency: 'TWD', value: 500 },
      { currency: 'JPY', value: -3000 }
    ])).toEqual({
      settled: false,
      receivableText: 'NT$500',
      payableText: '¥3,000',
      text: '應收 NT$500／應付 ¥3,000'
    })
  })

  it('單一幣別在 0.05 內視為已結清', () => {
    expect(formatDirectedBalances([
      { currency: 'TWD', value: 0.04 },
      { currency: 'JPY', value: 0 }
    ]).settled).toBe(true)
    expect(formatDirectedBalances([
      { currency: 'TWD', value: 0.04 },
      { currency: 'JPY', value: 3000 }
    ])).toMatchObject({
      settled: false,
      receivableText: '¥3,000',
      payableText: null
    })
  })
})
