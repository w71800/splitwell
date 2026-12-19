import { describe, expect, it } from 'vitest'
import {
  generateResetCode,
  isResetCodeFormat,
  normalizeResetCode,
  RESET_CODE_LENGTH
} from '@/utils/resetCode'

describe('reset code helpers', () => {
  it('normalizes spaces, hyphens, and case', () => {
    expect(normalizeResetCode(' ab-cd efgh ')).toBe('ABCDEFGH')
  })

  it('accepts generated codes and rejects lookalikes', () => {
    const code = generateResetCode()
    expect(code).toHaveLength(RESET_CODE_LENGTH)
    expect(isResetCodeFormat(code)).toBe(true)
    expect(isResetCodeFormat('abcd-efgh')).toBe(true)
    expect(isResetCodeFormat('00000000')).toBe(false)
    expect(isResetCodeFormat('SHORT')).toBe(false)
  })
})
