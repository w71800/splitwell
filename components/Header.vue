<!-- 
  @todo: 
  - 修飾一下 summary 的呈現，或許可以把結構抽離出來作為一個元件
  - 撰寫 summary 的單元測試

-->

<template lang="pug">
header.header
  .header__container
    .header__hero
      img(src="/imgs/hero.png")
    .header__avatar
      img(:src="entityData.avatar ?? '/avatars/default.png'")
    h1.header__title {{ title }}
    .summary
      ul.summary__list
        li.summary__item(
          v-for="item in summary" 
          :key="item.displayName"
        )
          span.summary__label {{ displayLabel(item) }}
          span.summary__status(:class="statusClass(item)") {{ `${item.status} ` }} 
          span.summary__value {{ Math.abs(item.value) }} 元
</template>
  
<script setup lang="ts">
import { computed, type Reactive } from 'vue'
import type { Group, Summary, User } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { useRoute } from 'vue-router'

const { id: userId, getFriendById, getGroupById } = useUserDataStore()
const { id: paramsId } = useRoute().params

const props = defineProps<{
  title: string
  summary: Summary[]
}>()

const entityData = (getFriendById(paramsId as string) ?? getGroupById(paramsId as string)) as Reactive<User|Group>

const displayLabel = computed(() => {
  return (item: Summary['partial'][number]) => `${item.id === userId ? '我' : item.displayName}：`
})

const statusClass = computed(() => {
  return (item: Summary['partial'][number]) => {
    if (item.status === '可回收') {
      return 'isPayer'
    }
    return ''
  }
})
</script>

<style lang="sass" scoped>
// @keyframes parallax-avatar
//   from
//     transform: translateY(0px)
//     box-shadow: 2px 2px 2px 0 rgba(0, 0, 0, .5)
//   to
//     transform: translateY(-50px)
//     box-shadow: 6px 6px 5px 0 rgba(0, 0, 0, .5)

// @keyframes parallax-hero
//   from
//     transform: translateY(0px)
//   to
//     transform: translateY(20px)
  
.header
  margin-bottom: 8px
  &__title
    padding: 0 20px
    font-size: 1.6rem
    font-weight: $font_weight_bold
    letter-spacing: 0.01em
    color: $color_ink
  &__hero
    +block_size(100%, 200px)
    background-color: $color_primary
    margin-bottom: 64px
    overflow: hidden
    animation: parallax-hero linear 1s
    animation-timeline: scroll()
    opacity: 0.92
    &::after
      content: ""
      position: absolute
      left: 0
      right: 0
      bottom: 0
      height: 56px
      background: linear-gradient(transparent, rgba(#fff, 0.72))
    img
      +img_fullwidth
  &__avatar
    --size: 96px
    border-radius: 50%
    border: 4px solid #fff
    box-shadow: 0 0 0 3px rgba($color_primary, 0.9), 0 10px 24px rgba(28, 48, 38, 0.16)
    +block_size(var(--size))
    background-color: white
    position: absolute
    left: 20px
    top: calc(200px - 48px)
    +flex_center()
    overflow: hidden
    animation: parallax-avatar linear 1s
    animation-timeline: scroll()
    img
      border-radius: 50%
      +img_fullwidth(100%)
  
.summary
  margin: 14px 20px 0
  padding: 14px 16px
  font-size: 14px
  color: $color_muted
  background: #f7faf8
  border: 1px solid $color_line
  border-radius: 16px
  &__list
    margin: 0
    padding: 0
  &__item
    list-style: none
    display: flex
    align-items: baseline
    gap: 4px
    margin-bottom: 8px
    &:last-child
      margin-bottom: 0
  &__label
    font-weight: $font_weight_semibold
    color: $color_ink
  &__status
    font-weight: $font_weight_semibold
    &.isPayer
      color: $color_primary
    &:not(.isPayer)
      color: $color_secondary
  &__value
    margin-left: auto
    font-weight: $font_weight_semibold
    font-variant-numeric: tabular-nums
    color: $color_ink
</style>