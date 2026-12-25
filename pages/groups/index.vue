<template lang="pug">
.groups(:class="{ 'groups--empty': !groups?.length }")
  SeasonSnow(ledger)
  .groups__header
    button.add(
      type="button"
      :class="{ active: isCreating }"
      aria-label="新增群組"
      @click="isCreating = !isCreating"
    )
      UiIcon(name="group-add")
  .empty(v-if="!groups?.length")
    UiIcon(name="group")
    p 目前尚未有群組
  .groups__list(v-if="groups?.length")
    ListItem(
      v-for="group in groups" 
      :key="group.id" 
      :id="group.id" 
      :avatar="displayAvatar(group)" 
      :name="group.name"
    )
  GroupCreator(v-if="isCreating" @close="isCreating = false")
  SeasonSnowman
</template>

<script setup lang="ts">
import SeasonSnow from '@/components/SeasonSnow.vue'
import SeasonSnowman from '@/components/SeasonSnowman.vue'
import { useUserDataStore } from '@/store/userData'
import { storeToRefs } from 'pinia'
import GroupCreator from '@/components/GroupCreator.vue'

const userDataStore = useUserDataStore()
const { groups } = storeToRefs(userDataStore)
const isCreating = ref(false)
const displayAvatar = (group) => group.avatar ?? '/avatars/default.png'

</script>

<style scoped lang="sass">
.groups__header
  grid-column: 1 / -1
  display: flex
  align-items: center
  padding: 16px 2px 4px

.groups__list
  padding-top: 16px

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
  &.active
    background: $color_primary
    border-color: transparent
    color: #fff
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.18)
    transform: translateY(1px)

.groups--empty
  display: flex
  flex-direction: column
  min-height: calc(100vh - 220px)

.empty
  flex: 1
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 12px
  text-align: center
  color: $color_muted
  svg
    width: 64px
    height: 64px
    display: block
  p
    color: $color_muted
    font-size: 0.95rem
    font-weight: $font_weight_medium

@media screen and (min-width: $layout_desktop)
  .groups__list
    grid-column: 1 / -1
    display: grid
    grid-template-columns: repeat(2, minmax(0, 1fr))
    gap: 12px

  .groups--empty
    min-height: 100%
</style>