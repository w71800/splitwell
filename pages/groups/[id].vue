<!-- 
  @todo:
  - 繼續完善群組頁面的呈現
-->

<template lang="pug">
NotFound(v-if="showLoadError" kind="load-error" @retry="retryLoad")
NotFound(v-else-if="showMissing" kind="group")
.page.groups-page(v-else-if="group")
  SeasonSnow(ledger)
  .container
    Header(:title="group?.name || ''" :summary="partialSummary" editable)
      template(#summary-action)
        Button.settleup-button(@click="handleSettleUp" themeColor="primary") 結算
    .members(v-if="group")
      .members__list
        .member(v-for="member in group.members" :key="member.id")
          img(:src="member.avatar || '/avatars/default.png'" alt="")
          span {{ member.id === userId ? '我' : member.displayName }}
        button.add(
          type="button"
          aria-label="新增成員"
          @click="isAddingMembers = true"
        )
          UiIcon(name="member-add")
    GroupMemberPicker(
      v-if="isAddingMembers && group"
      :group-id="group.id"
      :member-ids="group.members.map(member => member.id)"
      @close="isAddingMembers = false"
    )
    //- Button.settleup-button(@click="handleSettleUp" themeColor="secondary") 結算
  .records
    Record(v-for="record in records" :key="record.id" :record="record")
</template>

<script setup lang="ts">
import { computed, inject, type Ref } from 'vue'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { getSummary } from '@/utils/utils'
import Button from '@/components/Button.vue'
import GroupMemberPicker from '@/components/GroupMemberPicker.vue'
import NotFound from '@/components/NotFound.vue'
import { collectSubjectBalances } from '@/utils/DebtsTracker'
import { settlementFromBalance, unsettledBalances, useSettlementsStore } from '@/store/settlements'
import { useToast } from '@/utils/composable'
import useAppDataStatus from '@/composables/appData'
import { routeParamId, shouldShowLoadError, shouldShowMissing } from '@/utils/notFound'

const route = useRoute()
const groupId = computed(() => routeParamId(route.params.id as string | string[] | undefined))
const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const { id: userId, groups } = storeToRefs(userDataStore)
const dataStatus = useAppDataStatus()
const isLoading = inject('isLoading') as Ref<boolean>
const initApp = inject('initApp') as (then?: () => unknown) => Promise<void>

const records = computed(() => recordsStore.getRecordsByGroup(groupId.value))
const partialSummary = computed(() => getSummary(records.value, userId.value).partial)
const group = computed(() => groups.value?.find(item => item.id === groupId.value) ?? null)
const showLoadError = computed(() => shouldShowLoadError(dataStatus.value))
const showMissing = computed(() => shouldShowMissing({
  dataStatus: dataStatus.value,
  loading: Boolean(isLoading?.value),
  found: Boolean(group.value)
}))
const retryLoad = () => initApp().catch((error) => console.error(error))
const isAddingMembers = ref(false)
const settlementsStore = useSettlementsStore()
const showToast = useToast()

const handleSettleUp = () => {
  const drafts = (group.value?.members ?? [])
    .filter(member => member.id !== userId.value)
    .map(member => {
      const pending = unsettledBalances(collectSubjectBalances(userId.value, records.value, member.id))
      if (!pending.length) return null
      return {
        ...settlementFromBalance(userId.value, member.id, pending[0]),
        balances: pending
      }
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  if (!drafts.length) {
    showToast('info', '已結清')
    return
  }
  settlementsStore.toggleSettlementEditor()
  drafts.forEach(draft => settlementsStore.addSettlement(draft))
}
</script>

<style scoped lang="sass">
.records
  padding: 0 20px
  padding-bottom: 80px

.container
  margin-bottom: 20px

.members
  margin: 14px 20px 0
  &__list
    display: flex
    flex-wrap: wrap
    align-items: center
    gap: 8px

.member
  display: inline-flex
  align-items: center
  gap: 8px
  padding: 4px 12px 4px 4px
  border: 1px solid $color_line
  border-radius: 999px
  background: #f7faf8
  color: $color_ink
  img
    width: 24px
    height: 24px
    border-radius: 50%
    object-fit: cover
  span
    font-size: 0.88rem
    font-weight: $font_weight_medium

.add
  display: flex
  align-items: center
  justify-content: center
  flex-shrink: 0
  width: 40px
  height: 40px
  padding: 0
  line-height: 0
  border: 1px solid $color_line
  border-radius: 50%
  background: #fff
  color: $color_muted
  box-shadow: 0 1px 2px rgba(40, 61, 54, 0.06)
  cursor: pointer
  svg
    display: block
    width: 20px
    height: 20px
</style>
