export const MONEY_DECIMALS = 1
export const MONEY_UNIT = 0.1
export const SETTLED_THRESHOLD = 0.05

const REMAINDER_EPSILON = 1e-8

function normalizeRecordCurrency(value: unknown): 'TWD' | 'JPY' | 'USD' {
  if (typeof value !== 'string') return 'TWD'
  const trimmed = value.trim().toUpperCase()
  if (trimmed === 'JPY' || trimmed === 'USD' || trimmed === 'TWD') return trimmed
  return 'TWD'
}

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0
  const sign = amount < 0 ? -1 : 1
  return sign * (Math.round(Math.abs(amount) * 10) / 10)
}

export function formatTwd(amount: number): string {
  if (!Number.isFinite(amount)) return '0'
  const rounded = roundMoney(amount)
  const fractionDigits = Number.isInteger(rounded) ? 0 : 1
  return rounded.toLocaleString('zh-TW', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 1
  })
}

export function amountsMatch(left: number, right: number, threshold = SETTLED_THRESHOLD): boolean {
  return Math.abs(left - right) < threshold
}

export function sumMoney(values: number[]): number {
  const tenths = values.reduce((sum, value) => sum + Math.round(roundMoney(value) * 10), 0)
  return tenths / 10
}

export function splitByLargestRemainder(
  total: number,
  weights: number[],
  payerIndex: number | null = null
): number[] {
  const shares = weights.map(() => 0)
  const totalTenths = Math.round(roundMoney(total) * 10)
  const active = weights
    .map((weight, index) => ({ weight: Number(weight) || 0, index }))
    .filter(item => item.weight > 0)
  const weightSum = active.reduce((sum, item) => sum + item.weight, 0)

  if (active.length === 0 || weightSum <= 0 || totalTenths === 0) {
    return shares
  }

  const parts = active.map(item => {
    const exact = (totalTenths * item.weight) / weightSum
    const floored = Math.floor(exact + REMAINDER_EPSILON)
    return {
      index: item.index,
      floored,
      remainder: exact - floored
    }
  })

  let leftover = totalTenths - parts.reduce((sum, part) => sum + part.floored, 0)
  if (leftover < 0) leftover = 0

  parts.sort((left, right) => {
    if (Math.abs(right.remainder - left.remainder) > REMAINDER_EPSILON) {
      return right.remainder - left.remainder
    }
    const leftIsPayer = payerIndex !== null && left.index === payerIndex
    const rightIsPayer = payerIndex !== null && right.index === payerIndex
    if (leftIsPayer !== rightIsPayer) return leftIsPayer ? 1 : -1
    return left.index - right.index
  })

  for (let i = 0; i < leftover; i += 1) {
    parts[i % parts.length].floored += 1
  }

  for (const part of parts) {
    shares[part.index] = roundMoney(part.floored / 10)
  }

  return shares
}

type MoneyDivision = { value: number | '' }
type MoneyPayer = { paid: number }

export function coerceDivisionAmount(value: unknown): number {
  if (value === '' || value == null) return 0
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : 0
}

export function toBlankZeroEditorValue(value: unknown): number | '' {
  if (value === '' || value == null) return ''
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount === 0) return ''
  return typeof value === 'number' ? value : amount
}

export function shouldRoundDivisionValues(splitor: string, isSettlement?: boolean): boolean {
  return splitor === 'fixed' || isSettlement === true
}

export function normalizeRecordMoney<T extends {
  value: number | null
  splitor: string
  isSettlement?: boolean
  currency?: string
  payers: MoneyPayer
  divisions: MoneyDivision[]
}>(record: T): T {
  const roundDivisions = shouldRoundDivisionValues(record.splitor, record.isSettlement)
  const currency = 'currency' in record
    ? normalizeRecordCurrency((record as { currency?: unknown }).currency)
    : undefined
  return {
    ...record,
    ...(currency ? { currency } : {}),
    value: record.value == null ? record.value : roundMoney(Number(record.value)),
    payers: {
      ...record.payers,
      paid: roundMoney(Number(record.payers.paid))
    },
    divisions: record.divisions.map(division => ({
      ...division,
      value: roundDivisions
        ? roundMoney(coerceDivisionAmount(division.value))
        : (division.value === '' ? 0 : division.value)
    }))
  }
}

export function normalizeRecordInputMoney<T extends {
  value: number
  splitor: string
  isSettlement?: boolean
  currency?: string
  payers: { paid: number }[]
  divisions: { value: number | '' }[]
}>(input: T): T {
  const roundDivisions = shouldRoundDivisionValues(input.splitor, input.isSettlement)
  const currency = 'currency' in input
    ? normalizeRecordCurrency((input as { currency?: unknown }).currency)
    : undefined
  return {
    ...input,
    ...(currency ? { currency } : {}),
    value: roundMoney(Number(input.value)),
    payers: input.payers.map(payer => ({
      ...payer,
      paid: roundMoney(Number(payer.paid))
    })),
    divisions: input.divisions.map(division => ({
      ...division,
      value: roundDivisions
        ? roundMoney(coerceDivisionAmount(division.value))
        : (division.value === '' ? 0 : division.value)
    }))
  }
}
