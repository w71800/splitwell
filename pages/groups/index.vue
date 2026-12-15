<template lang="pug">
.groups(:class="{ 'groups--empty': !groups?.length }")
  .groups__header
    h1.page-title 群組
    button.add(type="button" @click="isCreating = true") 新增群組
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
  justify-content: space-between
  gap: 12px

.add
  flex-shrink: 0
  border: none
  border-radius: 999px
  padding: 8px 14px
  background: $color_primary
  color: #fff
  font-weight: $font_weight_semibold
  letter-spacing: 0.04em
  cursor: pointer
  &:hover
    filter: brightness(1.06)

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
  .groups--empty
    min-height: 100%
</style>