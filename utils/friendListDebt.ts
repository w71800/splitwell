import type { CurrencyBalance, Record } from '@/types/types'
import { collectSubjectBalances } from '@/utils/DebtsTracker'
import { formatDirectedBalances } from '@/utils/currency'

export interface FriendListDebtLine {
  text: string
  payable: boolean
  settled: boolean
}

/** 與好友明細頁相同：該好友參與的群組內外帳目一起加總。 */
export function collectFriendListBalances(
  userId: string,
  records: Record[],
  friendId: string
): CurrencyBalance[] {
  const friendRecords = records.filter(record =>
    record.participants.some(participant => participant.id === friendId)
  )
  return collectSubjectBalances(userId, friendRecords, friendId)
}

/** 列表用精簡文案，不重複好友名字；規則沿用 formatDirectedBalances。 */
export function friendListDebtLines(balances: CurrencyBalance[]): FriendListDebtLine[] {
  const directed = formatDirectedBalances(balances)
  if (directed.settled) {
    return [{ text: '無欠款', payable: false, settled: true }]
  }

  const lines: FriendListDebtLine[] = []
  if (directed.receivableText) {
    lines.push({
      text: `應收 ${directed.receivableText}`,
      payable: false,
      settled: false
    })
  }
  if (directed.payableText) {
    lines.push({
      text: `應付 ${directed.payableText}`,
      payable: true,
      settled: false
    })
  }
  return lines
}
