<template lang="pug">
.page.friends-page
  SeasonSnow(ledger)
  .container
    Header(:title="friend?.displayName || ''" :relationship="relationship")
    Button.settleup-button(@click="handleSettleUp" themeColor="primary") 結算
  .records
    Record(v-for="record in displayRecords" :key="record.id" :record="record")
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { friendRelationshipByCurrency } from '@/utils/utils'
import { collectSubjectBalances } from '@/utils/DebtsTracker'
import { useSettlementsStore, settlementFromBalance, unsettledBalances } from '@/store/settlements'
import Button from '@/components/Button.vue'
import { useToast } from '@/utils/composable'

const route = useRoute()
const { id: friendId } = route.params

const settlementsStore = useSettlementsStore()
const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const showToast = useToast()
const displayRecords = computed(() => recordsStore.getRecordsByFriend(friendId as string))


const { id: userId, friends } = storeToRefs(userDataStore)
const friend = computed(() => friends.value?.find(item => item.id === friendId))
const balances = computed(() => collectSubjectBalances(userId.value, displayRecords.value, friendId as string))
const relationship = computed(() => {
  return friendRelationshipByCurrency(balances.value, friend.value?.displayName ?? '對方')
})


const handleSettleUp = () => {
  const pending = unsettledBalances(balances.value)
  if (!pending.length) {
    showToast('info', '已結清')
    return
  }
  settlementsStore.toggleSettlementEditor()
  const first = pending[0]
  const draft = settlementFromBalance(userId.value, friendId as string, first)
  settlementsStore.addSettlement({
    ...draft,
    balances: pending
  })
}

// 可以考慮添加一個緩存機制
// const cachedRecords = useMemo(() => displayRecords.value, [id])
</script>

<style scoped lang="sass">
.container
  margin-bottom: 20px

.records
  padding: 0 20px
  padding-bottom: 80px

.settleup-button
  margin: 4px 20px 0
</style>
