<template lang="pug">
NotFound(v-if="showLoadError" kind="load-error" @retry="retryLoad")
NotFound(v-else-if="showMissing" kind="friend")
.page.friends-page(v-else-if="friend")
  SeasonSnow(ledger)
  .container
    Header(:title="friend?.displayName || ''" :relationship="relationship")
      template(#summary-action)
        Button.settleup-button(@click="handleSettleUp" themeColor="primary") 結算
  .records
    Record(v-for="record in displayRecords" :key="record.id" :record="record")
</template>

<script setup lang="ts">
import { computed, inject, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { friendRelationshipByCurrency } from '@/utils/utils'
import { collectSubjectBalances } from '@/utils/DebtsTracker'
import { useSettlementsStore, settlementFromBalance, unsettledBalances } from '@/store/settlements'
import Button from '@/components/Button.vue'
import NotFound from '@/components/NotFound.vue'
import { useToast } from '@/utils/composable'
import useAppDataStatus from '@/composables/appData'
import { routeParamId, shouldShowLoadError, shouldShowMissing } from '@/utils/notFound'

const route = useRoute()
const friendId = computed(() => routeParamId(route.params.id as string | string[] | undefined))
const dataStatus = useAppDataStatus()
const isLoading = inject('isLoading') as Ref<boolean>
const initApp = inject('initApp') as (then?: () => unknown) => Promise<void>

const settlementsStore = useSettlementsStore()
const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const showToast = useToast()
const displayRecords = computed(() => recordsStore.getRecordsByFriend(friendId.value))


const { id: userId, friends } = storeToRefs(userDataStore)
const friend = computed(() => friends.value?.find(item => item.id === friendId.value))
const showLoadError = computed(() => shouldShowLoadError(dataStatus.value))
const showMissing = computed(() => shouldShowMissing({
  dataStatus: dataStatus.value,
  loading: Boolean(isLoading?.value),
  found: Boolean(friend.value)
}))
const retryLoad = () => initApp().catch((error) => console.error(error))
const balances = computed(() => collectSubjectBalances(userId.value, displayRecords.value, friendId.value))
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
  const draft = settlementFromBalance(userId.value, friendId.value, first)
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
</style>
