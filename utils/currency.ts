import { formatTwd, roundMoney, SETTLED_THRESHOLD, sumMoney } from '@/utils/money'

export const SUPPORTED_CURRENCIES = ['TWD', 'JPY', 'USD'] as const
export type CurrencyCode = typeof SUPPORTED_CURRENCIES[number]
export const DEFAULT_CURRENCY: CurrencyCode = 'TWD'

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  TWD: 'NT$',
  JPY: '¥',
  USD: 'US$'
}

export interface CurrencyBalance {
  currency: CurrencyCode
  value: number
}

export interface CurrencyAmount {
  currency: CurrencyCode
  amount: number
}

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return value === 'TWD' || value === 'JPY' || value === 'USD'
}

export function normalizeCurrency(value: unknown): CurrencyCode {
  if (typeof value !== 'string') return DEFAULT_CURRENCY
  const trimmed = value.trim().toUpperCase()
  return isCurrencyCode(trimmed) ? trimmed : DEFAULT_CURRENCY
}

export function isSupportedCurrencyInput(value: unknown): boolean {
  if (value == null) return true
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return true
  return isCurrencyCode(trimmed.toUpperCase())
}

export function currencySymbol(currency: unknown): string {
  return CURRENCY_SYMBOLS[normalizeCurrency(currency)]
}

export function formatMoney(amount: number, currency?: unknown): string {
  const rounded = roundMoney(amount)
  const formatted = formatTwd(Math.abs(rounded))
  const symbol = currencySymbol(currency)
  return rounded < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`
}

export function isSettledAmount(value: number): boolean {
  return Math.abs(roundMoney(value)) <= SETTLED_THRESHOLD
}

export function emptyCurrencyMap(): Record<CurrencyCode, number> {
  return { TWD: 0, JPY: 0, USD: 0 }
}

export function addCurrencyValue(
  totals: Record<CurrencyCode, number>,
  currency: unknown,
  value: number
): Record<CurrencyCode, number> {
  const code = normalizeCurrency(currency)
  totals[code] = roundMoney(totals[code] + roundMoney(value))
  return totals
}

export function currencyMapToBalances(
  totals: Record<CurrencyCode, number>,
  options: { includeSettled?: boolean } = {}
): CurrencyBalance[] {
  return SUPPORTED_CURRENCIES
    .map(currency => ({ currency, value: roundMoney(totals[currency] ?? 0) }))
    .filter(item => options.includeSettled || !isSettledAmount(item.value))
}

export function currencyMapToAmounts(
  totals: Record<CurrencyCode, number>,
  options: { includeZero?: boolean } = {}
): CurrencyAmount[] {
  return SUPPORTED_CURRENCIES
    .map(currency => ({ currency, amount: roundMoney(totals[currency] ?? 0) }))
    .filter(item => options.includeZero || item.amount !== 0)
}

export function mergeCurrencyBalances(balances: CurrencyBalance[]): CurrencyBalance[] {
  const totals = emptyCurrencyMap()
  for (const item of balances) {
    addCurrencyValue(totals, item.currency, item.value)
  }
  return currencyMapToBalances(totals)
}

export function formatCurrencyAmounts(amounts: CurrencyAmount[]): string {
  const visible = SUPPORTED_CURRENCIES
    .map(currency => amounts.find(item => item.currency === currency))
    .filter((item): item is CurrencyAmount => item != null && item.amount !== 0)
  if (visible.length === 0) return formatMoney(0, DEFAULT_CURRENCY)
  return visible.map(item => formatMoney(item.amount, item.currency)).join(' + ')
}

export function formatBalancesSameDirection(balances: CurrencyBalance[]): string {
  return formatCurrencyAmounts(
    balances
      .filter(item => !isSettledAmount(item.value))
      .map(item => ({ currency: item.currency, amount: Math.abs(item.value) }))
  )
}

export function splitBalancesByDirection(balances: CurrencyBalance[]): {
  receivable: CurrencyBalance[]
  payable: CurrencyBalance[]
  settled: boolean
} {
  const receivable: CurrencyBalance[] = []
  const payable: CurrencyBalance[] = []
  for (const item of mergeCurrencyBalances(balances)) {
    if (isSettledAmount(item.value)) continue
    if (item.value > 0) receivable.push(item)
    else payable.push({ currency: item.currency, value: roundMoney(-item.value) })
  }
  return {
    receivable,
    payable,
    settled: receivable.length === 0 && payable.length === 0
  }
}

export function formatDirectedBalances(balances: CurrencyBalance[]): {
  settled: boolean
  receivableText: string | null
  payableText: string | null
  text: string
} {
  const split = splitBalancesByDirection(balances)
  if (split.settled) {
    return { settled: true, receivableText: null, payableText: null, text: '無欠款' }
  }
  const receivableText = split.receivable.length
    ? formatBalancesSameDirection(split.receivable)
    : null
  const payableText = split.payable.length
    ? formatBalancesSameDirection(split.payable.map(item => ({ ...item, value: -item.value })))
    : null
  if (receivableText && payableText) {
    return {
      settled: false,
      receivableText,
      payableText,
      text: `應收 ${receivableText}／應付 ${payableText}`
    }
  }
  return {
    settled: false,
    receivableText,
    payableText,
    text: receivableText ? `應收 ${receivableText}` : `應付 ${payableText}`
  }
}

export function sumAmountsByCurrency(
  items: Array<{ currency?: unknown, amount: number }>
): CurrencyAmount[] {
  const totals = emptyCurrencyMap()
  for (const item of items) {
    addCurrencyValue(totals, item.currency, item.amount)
  }
  return currencyMapToAmounts(totals)
}

export function sumMoneyByCurrency(
  items: Array<{ currency?: unknown, value: number }>
): CurrencyAmount[] {
  return sumAmountsByCurrency(items.map(item => ({ currency: item.currency, amount: item.value })))
}

export function collectRecordBalances(
  records: Array<{ currency?: unknown }>,
  getBalance: (record: { currency?: unknown }, index: number) => number
): CurrencyBalance[] {
  const totals = emptyCurrencyMap()
  records.forEach((record, index) => {
    addCurrencyValue(totals, record.currency, getBalance(record, index))
  })
  return currencyMapToBalances(totals, { includeSettled: true })
}
