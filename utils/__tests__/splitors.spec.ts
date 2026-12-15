import { getDebts, getSplitError, splitors } from '@/utils/utils'
import type { Division, Payer, Record as SplitRecord } from '@/types/types'

const you = { id: 'you', displayName: '你', avatar: null, email: 'you@example.com' }
const hua = { id: 'hua', displayName: '小華', avatar: null, email: 'hua@example.com' }
const fang = { id: 'fang', displayName: '小芳', avatar: null, email: 'fang@example.com' }

const share = (person: typeof you, value: number): Division => ({
  id: person.id,
  displayName: person.displayName,
  avatar: person.avatar,
  value
})

const payer = (person: typeof you, paid: number): Payer => ({
  ...person,
  paid
})

const record = (input: {
  value: number
  splitor: SplitRecord['splitor']
  divisions: Division[]
  paidBy?: typeof you
}): SplitRecord => {
  const paidBy = input.paidBy ?? you
  return {
    id: 'record-1',
    title: '測試帳',
    value: input.value,
    currency: 'TWD',
    fullDate: new Date('2025-03-20'),
    participants: [you, hua, fang],
    divisions: input.divisions,
    payers: payer(paidBy, input.value),
    splitor: input.splitor,
    group: null
  }
}

const sharesOf = (rows: ReturnType<typeof splitors.equal>) =>
  Object.fromEntries(rows.map(row => [row.id, row.shouldPay]))

const netsOf = (rows: ReturnType<typeof getDebts>) =>
  Object.fromEntries(rows.map(row => [row.id, row.debt]))

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

describe('分帳金額', () => {
  it('平均：兩人平分 200，你先付', () => {
    const bill = record({
      value: 200,
      splitor: 'equal',
      divisions: [share(you, 1), share(hua, 1)]
    })

    expect(sharesOf(splitors.equal(bill))).toEqual({ you: 100, hua: 100 })
    expect(netsOf(getDebts(bill))).toEqual({ you: 100, hua: -100 })
  })

  it('平均：三人平分 100，除不盡時仍用總額均分', () => {
    const bill = record({
      value: 100,
      splitor: 'equal',
      divisions: [share(you, 1), share(hua, 1), share(fang, 1)]
    })
    const shares = sharesOf(splitors.equal(bill))

    expect(shares.you).toBeCloseTo(100 / 3)
    expect(shares.hua).toBeCloseTo(100 / 3)
    expect(shares.fang).toBeCloseTo(100 / 3)
    expect(sum(Object.values(shares))).toBeCloseTo(100)
    expect(sum(Object.values(netsOf(getDebts(bill))))).toBeCloseTo(0)
  })

  it('平均：一人不參加，300 由其餘兩人平分', () => {
    const bill = record({
      value: 300,
      splitor: 'equal',
      divisions: [share(you, 1), share(hua, 1), share(fang, 0)]
    })

    expect(sharesOf(splitors.equal(bill))).toEqual({ you: 150, hua: 150, fang: 0 })
    const nets = netsOf(getDebts(bill))
    expect(nets.you).toBe(150)
    expect(nets.hua).toBe(-150)
    expect(nets.fang).toBeCloseTo(0)
  })

  it('平均：付款的人自己不參加，300 全由另外兩人分', () => {
    const bill = record({
      value: 300,
      splitor: 'equal',
      divisions: [share(you, 0), share(hua, 1), share(fang, 1)]
    })

    expect(sharesOf(splitors.equal(bill))).toEqual({ you: 0, hua: 150, fang: 150 })
    expect(netsOf(getDebts(bill))).toEqual({ you: 300, hua: -150, fang: -150 })
  })

  it('定值：100 拆成 70 與 30', () => {
    const bill = record({
      value: 100,
      splitor: 'fixed',
      divisions: [share(you, 70), share(hua, 30)]
    })

    expect(sharesOf(splitors.fixed(bill))).toEqual({ you: 70, hua: 30 })
    expect(netsOf(getDebts(bill))).toEqual({ you: 30, hua: -30 })
  })

  it('定值：三人 50、30、20，合計等於總額', () => {
    const bill = record({
      value: 100,
      splitor: 'fixed',
      divisions: [share(you, 50), share(hua, 30), share(fang, 20)]
    })
    const shares = sharesOf(splitors.fixed(bill))

    expect(shares).toEqual({ you: 50, hua: 30, fang: 20 })
    expect(sum(Object.values(shares))).toBe(100)
    expect(sum(Object.values(netsOf(getDebts(bill))))).toBe(0)
  })

  it('百分比：200 按 50%、30%、20%', () => {
    const bill = record({
      value: 200,
      splitor: 'percentage',
      divisions: [share(you, 50), share(hua, 30), share(fang, 20)]
    })

    expect(sharesOf(splitors.percentage(bill))).toEqual({ you: 100, hua: 60, fang: 40 })
    expect(netsOf(getDebts(bill))).toEqual({ you: 100, hua: -60, fang: -40 })
  })

  it('百分比：有人是 0%，250 按 60% 與 40%', () => {
    const bill = record({
      value: 250,
      splitor: 'percentage',
      divisions: [share(you, 60), share(hua, 40), share(fang, 0)]
    })

    expect(sharesOf(splitors.percentage(bill))).toEqual({ you: 150, hua: 100, fang: 0 })
    const nets = netsOf(getDebts(bill))
    expect(nets.you).toBe(100)
    expect(nets.hua).toBe(-100)
    expect(nets.fang).toBeCloseTo(0)
  })

  it('比例：1:1:2 分 400', () => {
    const bill = record({
      value: 400,
      splitor: 'ratio',
      divisions: [share(you, 1), share(hua, 1), share(fang, 2)]
    })

    expect(sharesOf(splitors.ratio(bill))).toEqual({ you: 100, hua: 100, fang: 200 })
    expect(netsOf(getDebts(bill))).toEqual({ you: 300, hua: -100, fang: -200 })
  })

  it('比例：1:2:3 分 600', () => {
    const bill = record({
      value: 600,
      splitor: 'ratio',
      divisions: [share(you, 1), share(hua, 2), share(fang, 3)]
    })
    const shares = sharesOf(splitors.ratio(bill))

    expect(shares).toEqual({ you: 100, hua: 200, fang: 300 })
    expect(sum(Object.values(shares))).toBe(600)
    expect(sum(Object.values(netsOf(getDebts(bill))))).toBe(0)
  })

  it('不完整的分帳會被擋下', () => {
    expect(getSplitError({ value: 300, splitor: 'equal', divisions: [share(you, 0), share(hua, 0)] })).toBe('至少要有一個人參加平均分帳')
    expect(getSplitError({ value: 100, splitor: 'fixed', divisions: [share(you, 70), share(hua, 20)] })).toBe('定值加總要等於總額')
    expect(getSplitError({ value: 200, splitor: 'percentage', divisions: [share(you, 50), share(hua, 30)] })).toBe('百分比加總要等於 100%')
    expect(getSplitError({ value: 400, splitor: 'ratio', divisions: [share(you, 0), share(hua, 0)] })).toBe('比例不能全部是 0')
  })

  it('完整的分帳可以通過', () => {
    expect(getSplitError({ value: 200, splitor: 'equal', divisions: [share(you, 1), share(hua, 1)] })).toBeNull()
    expect(getSplitError({ value: 100, splitor: 'fixed', divisions: [share(you, 70), share(hua, 30)] })).toBeNull()
    expect(getSplitError({ value: 200, splitor: 'percentage', divisions: [share(you, 50), share(hua, 50)] })).toBeNull()
    expect(getSplitError({ value: 400, splitor: 'ratio', divisions: [share(you, 1), share(hua, 1)] })).toBeNull()
  })

  it('只查某一個人時，回傳他的應負擔與淨額', () => {
    const bill = record({
      value: 200,
      splitor: 'equal',
      divisions: [share(you, 1), share(hua, 1)]
    })
    const [huaDebt] = getDebts(bill, hua.id)

    expect(huaDebt.shouldPay).toBe(100)
    expect(huaDebt.debt).toBe(-100)
  })
})
