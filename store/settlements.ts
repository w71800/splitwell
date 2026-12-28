import { defineStore, storeToRefs } from 'pinia'
import type { CurrencyBalance, Settlement } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import type { Record } from '@/types/types.js'
import { isSettledAmount, normalizeCurrency } from '@/utils/currency'
import { roundMoney } from '@/utils/money'
import { getSettlementError } from '@/utils/utils'

export interface SettlementDraft extends Settlement {
  counterpartId: string
  balances: CurrencyBalance[]
}

const fakeSettlements = [
  {
    creator: {
      id: "kmi4kmbqwn8z46e33987ktjt",
      displayName: "潘威利"
    },
    debtor: {
      id: 'kmi4kmbqwn8z46e33987ktjt',
      displayName: '潘威利'
    },
    creditor: {
      id: '',
      displayName: '李佩璇'
    },
    value: 100,
    currency: 'NTD'
  }
]

function resolvePersonName(id: string): string {
  const userDataStore = useUserDataStore()
  const { displayName: userDisplayName } = storeToRefs(userDataStore)
  if (id === userDataStore.id) return userDisplayName.value
  const friend = userDataStore.getFriendById(id)
  if (friend?.displayName) return friend.displayName
  for (const group of userDataStore.groups ?? []) {
    const member = group.members.find(item => item.id === id)
    if (member?.displayName) return member.displayName
  }
  return userDisplayName.value
}

export const createSettlement = (
  debtorId: string,
  creditorId: string,
  value: number = 0,
  currency: string = 'TWD'
): Settlement => {
  const { id: userId, displayName: userDisplayName } = storeToRefs(useUserDataStore())
  return {
    creator: {
      id: userId.value,
      displayName: userDisplayName.value
    },
    debtor: {
      id: debtorId,
      displayName: resolvePersonName(debtorId)
    },
    creditor: {
      id: creditorId,
      displayName: resolvePersonName(creditorId)
    },
    value: roundMoney(Math.abs(value)),
    currency: normalizeCurrency(currency)
  }
}

export function unsettledBalances(balances: CurrencyBalance[]): CurrencyBalance[] {
  return balances.filter(item => !isSettledAmount(item.value))
}

export function settlementFromBalance(
  userId: string,
  counterpartId: string,
  balance: CurrencyBalance
): SettlementDraft {
  const settlement = balance.value <= 0
    ? createSettlement(userId, counterpartId, balance.value, balance.currency)
    : createSettlement(counterpartId, userId, balance.value, balance.currency)
  return {
    ...settlement,
    counterpartId,
    balances: [balance]
  }
}

export function applySettlementCurrency(draft: SettlementDraft, currency: string, userId: string): SettlementDraft {
  const code = normalizeCurrency(currency)
  const balance = draft.balances.find(item => item.currency === code)
  if (!balance || isSettledAmount(balance.value)) return draft
  const next = settlementFromBalance(userId, draft.counterpartId, balance)
  return {
    ...next,
    balances: draft.balances
  }
}

export const transformSettlement = (settlement: Settlement): Omit<Record, 'id'> => {
  const { creditor, debtor } = settlement
  const settlementValue = roundMoney(settlement.value)
  const settlementError = getSettlementError(settlementValue)
  if (settlementError) throw new Error(settlementError)
  const currency = normalizeCurrency(settlement.currency)
  return {
    title: `結算 ${settlementValue} ${currency}`,
    value: settlementValue,
    currency,
    fullDate: new Date(),
    participants: [ 
      { ...creditor, tags: ["結清"] } , 
      { ...debtor, tags: ["結清"] }
    ],
    divisions: [ 
      { ...creditor, value: settlementValue }, 
      { ...debtor, value: -1 * settlementValue } 
    ],
    payers: { ...debtor, paid: 0 },
    splitor: 'fixed',
    group: null,
    isSettlement: true
  }
}


export const useSettlementsStore = defineStore('settlements', {
  state: () => ({
    settlements: [] as SettlementDraft[],
    isShow: false
  }),
  getters: {
    getSettlements: (state) => state.settlements
  },
  actions: {
    addSettlement(settlement: Settlement | SettlementDraft) {
      const draft: SettlementDraft = 'counterpartId' in settlement && 'balances' in settlement
        ? settlement
        : {
            ...settlement,
            counterpartId: settlement.debtor.id === settlement.creator.id
              ? settlement.creditor.id
              : settlement.debtor.id,
            balances: [{
              currency: normalizeCurrency(settlement.currency),
              value: settlement.debtor.id === settlement.creator.id
                ? -Math.abs(settlement.value)
                : Math.abs(settlement.value)
            }]
          }
      this.settlements.push(draft)
    },
    switchSettlementCurrency(index: number, currency: string, userId: string) {
      const current = this.settlements[index]
      if (!current) return
      this.settlements[index] = applySettlementCurrency(current, currency, userId)
    },
    toggleSettlementEditor() {
      if (this.isShow) {
        this.settlements = []
      }
      this.isShow = !this.isShow
    },

  }
})
