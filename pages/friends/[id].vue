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
import { friendRelationship } from '@/utils/utils'
import { sumMoney } from '@/utils/money'
import { useSettlementsStore, createSettlement } from '@/store/settlements'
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
const balance = computed(() => sumMoney(displayRecords.value.map(record => {
  return recordsStore.createDebtTracker(record.id).getBalance(friendId as string)
})))
const relationship = computed(() => {
  const summary = friendRelationship(balance.value, friend.value?.displayName ?? '對方')
  return {
    text: summary.text,
    amount: summary.amount,
    settled: summary.settled
  }
})


const handleSettleUp = () => {
  if (relationship.value.settled) {
    showToast('info', '已結清')
    return
  }
  let settlement = null
  settlementsStore.toggleSettlementEditor()
  if(balance.value <= 0) { // 如果我欠對方錢，則我結算
    settlement = createSettlement(userId.value, friendId as string, balance.value)
  } else { // 如果對方欠我錢，則對方結算
    settlement = createSettlement(friendId as string, userId.value, balance.value)
  }
  settlementsStore.addSettlement(settlement)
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