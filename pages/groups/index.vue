<template lang="pug">
.groups(:class="{ 'groups--empty': !groups?.length }")
  .groups__header
    button.add(
      type="button"
      :class="{ active: isCreating }"
      aria-label="新增群組"
      @click="isCreating = !isCreating"
    )
      svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
        circle(cx="7.2" cy="8.8" r="2.2")
        circle(cx="12.4" cy="8.2" r="2.5")
        path(d="M3.4 18c.55-2.7 2.2-4 4.4-4 1.4 0 2.6.6 3.4 1.5" stroke-linecap="round")
        path(d="M8.8 18.4c.6-2.7 2.3-4.1 4.8-4.1 1.2 0 2.2.35 3 .95" stroke-linecap="round")
        path(d="M18.1 12v5.2M15.5 14.6h5.2" stroke-linecap="round")
  .empty(v-if="!groups?.length")
    svg(viewBox="0 0 64 64" fill="currentColor" aria-hidden="true")
      g(opacity="0.45")
        circle(cx="16" cy="22" r="7")
        path(d="M4 46.5c1.2-8.2 5.6-12.5 12-12.5s10.8 4.3 12 12.5")
        circle(cx="48" cy="22" r="7")
        path(d="M36 46.5c1.2-8.2 5.6-12.5 12-12.5s10.8 4.3 12 12.5")
      circle(cx="32" cy="26" r="9")
      path(d="M14 58c2.2-11 8-17 18-17s15.8 6 18 17")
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
</template>

<script setup lang="ts">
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