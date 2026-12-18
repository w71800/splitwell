<template lang="pug">
.page.friends-page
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
import { formatTwd } from '@/store/personalSpending'
import { useSettlementsStore, createSettlement } from '@/store/settlements'
import Button from '@/components/Button.vue'

const route = useRoute()
const { id: friendId } = route.params

const settlementsStore = useSettlementsStore()
const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const displayRecords = computed(() => recordsStore.getRecordsByFriend(friendId as string))

const isNotificationShowing = inject('isNotificationShowing') as Ref<boolean>
const isProcessSuccess = inject('isProcessSuccess') as Ref<boolean>

const { id: userId, friends } = storeToRefs(userDataStore)
const friend = computed(() => friends.value?.find(item => item.id === friendId))
const balance = computed(() => displayRecords.value.reduce((acc, record) => {
  return acc + recordsStore.createDebtTracker(record.id).getBalance(friendId as string)
}, 0))
const relationship = computed(() => {
  const summary = friendRelationship(balance.value, friend.value?.displayName ?? '對方')
  return {
    text: summary.text,
    amount: summary.amount === null ? null : formatTwd(summary.amount),
    settled: summary.settled
  }
})


const handleSettleUp = () => {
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
  padding-bottom: 70px

.settleup-button
  margin: 4px 20px 0
</style>