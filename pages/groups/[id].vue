<!-- 
  @todo:
  - 繼續完善群組頁面的呈現
-->

<template lang="pug">
.page.groups-page
  SeasonSnow(ledger)
  .container
    Header(:title="group?.name || ''" :summary="partialSummary" editable)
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
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { getSummary } from '@/utils/utils'
import Button from '@/components/Button.vue'
import GroupMemberPicker from '@/components/GroupMemberPicker.vue'

const { id: groupId } = useRoute().params
const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const { id: userId, groups } = storeToRefs(userDataStore)

const records = computed(() => recordsStore.getRecordsByGroup(groupId as string))
const { partial: partialSummary } = getSummary(records.value, userId.value)
const group = computed(() => groups.value?.find(item => item.id === groupId) ?? null)
const isAddingMembers = ref(false)
const debtTrackers = computed(() => records.value.map(record => recordsStore.createDebtTracker(record.id)))
// const balance = computed(() => debtTrackers.value.reduce((acc, debtTracker) => acc + debtTracker.getBalance(groupId as string), 0))

// const handleSettleUp = () => {
//   let settlement = null
//   settlementsStore.toggleSettlementEditor()
//   if(balance.value <= 0) { // 如果我欠對方錢，則我結算
//     settlement = createSettlement(userId.value, friendId as string, balance.value)
//   } else { // 如果對方欠我錢，則對方結算
//     settlement = createSettlement(friendId as string, userId.value, balance.value)
//   }
//   settlementsStore.addSettlement(settlement)
// }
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

.settleup-button
  margin: 4px 20px 0
</style>
