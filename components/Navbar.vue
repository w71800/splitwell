<!-- 
  @todo 
  - 要動態取得使用者 id
  - 用 margin 來做中間的分隔
  - 調整一下 CSS 的寫法
  - 在進入群組或朋友的子頁時，navbar 一樣要有 highlight 的效果
-->

<template lang="pug">
nav.navbar
  NuxtLink.navbar__brand(to="/friends")
    img(src="/auth/logo.png" alt="")
    span 分帳
  .navbar__add-button(@click="handleAddNewRecord")
    span.plus +
    span.label 新增帳目
  .container
    .navbar__item(
      v-for="item in navItems" 
      :key="item.path" 
      :class=`{ 
        'active': isActive(item.path),
        'navbar__item--spacer': item.spacer, 
        'profile': item.name === '帳戶'
      }`
    )
      template(v-if="!item.spacer")
        .img_wrapper
          svg.nav-icon(v-if="item.path === '/friends'" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true")
            circle(cx="32" cy="20" r="12")
            path(d="M8 56c3.2-15 11.2-22 24-22s20.8 7 24 22")
          svg.nav-icon(v-else-if="item.path === '/groups'" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true")
            g(opacity="0.45")
              circle(cx="16" cy="22" r="7")
              path(d="M4 46.5c1.2-8.2 5.6-12.5 12-12.5s10.8 4.3 12 12.5")
              circle(cx="48" cy="22" r="7")
              path(d="M36 46.5c1.2-8.2 5.6-12.5 12-12.5s10.8 4.3 12 12.5")
            circle(cx="32" cy="26" r="9")
            path(d="M14 58c2.2-11 8-17 18-17s15.8 6 18 17")
          svg.nav-icon(v-else-if="item.path === '/records'" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true")
            rect(x="8" y="12" width="12" height="8" rx="2")
            rect(x="26" y="12" width="30" height="8" rx="2")
            rect(x="8" y="28" width="12" height="8" rx="2")
            rect(x="26" y="28" width="30" height="8" rx="2")
            rect(x="8" y="44" width="12" height="8" rx="2")
            rect(x="26" y="44" width="30" height="8" rx="2")
          img(
            v-else
            :src="isActive(item.path) ? item.icon.active : item.icon.inactive" 
            :alt="item.name"
          )
        .text {{ item.name }}
        NuxtLink(:to="item.path")
</template>

<script setup lang="ts">
import { inject } from 'vue'
import { useEditorStore } from '@/store/editor';
import { useUserDataStore } from '@/store/userData';

const route = useRoute()
const handleAddNewRecord = inject('handleAddNewRecord')

const userDataStore = useUserDataStore()
const editorStore = useEditorStore()

const { id: userId, displayName, avatar } = storeToRefs(userDataStore)
const { editorMode } = storeToRefs(editorStore)
console.log(avatar);



const navItems = [
  { 
    name: '朋友', 
    path: '/friends', 
    icon: {
      active: '/icons/friend_active.png',
      inactive: '/icons/friend_inactive.png'
    }
  },
  { 
    name: '群組', 
    path: '/groups', 
    icon: {
      active: '/icons/group_active.png',
      inactive: '/icons/group_inactive.png'
    }
  },
  { spacer: true },
  { 
    name: '帳目總表', 
    path: '/records',
  },
  { 
    name: '帳戶', 
    path: `/account`, 
    icon: {
      active: avatar.value ?? '/avatars/default.png',
      inactive: avatar.value ?? '/avatars/default.png'
    }
  },
]

const isActive = (pathString: string) => route.path.includes(pathString)

const handleAdd = () => {
  editorStore.openEditor()
  editorMode.value = 'add'
}
</script>

<style lang="sass" scoped>
.navbar
  position: fixed
  bottom: 0
  background-color: rgba(#fff, 0.96)
  box-shadow: 0 -1px 0 $color_line, 0 -12px 32px rgba(28, 48, 38, 0.06)
  backdrop-filter: blur(12px)
  -webkit-backdrop-filter: blur(12px)
  z-index: 100
  padding-bottom: env(safe-area-inset-bottom)

  &__brand
    display: none

  &__item
    text-align: center
    flex: 1
    padding-top: 10px
    cursor: pointer

    &--spacer
      flex: 0
      flex-basis: 92px
      border: none
      cursor: default
    
    .text
      color: $color_text
      white-space: nowrap
      font-size: 0.75rem

    a 
      display: block
      position: absolute
      top: 0
      +block_size(100%)

.navbar__item.profile
  .img_wrapper
    border-radius: 50%
    overflow: hidden
    border: 2px solid rgba(#999, 0.5)

.container
  display: flex
  align-items: flex-end

.navbar__add-button
  border-radius: 50%
  +block_size(78px)
  position: absolute
  top: 0
  left: 50%
  z-index: 2
  transform: translate(-50%, -42%)
  background-color: $color_primary
  color: #fff
  display: flex
  align-items: center
  justify-content: center
  cursor: pointer
  box-shadow: 0 8px 20px rgba($color_primary, 0.38)
  transition: filter 0.16s ease, transform 0.16s ease

  .plus
    font-size: 3.6rem
    line-height: 1
    font-weight: $font_weight_regular
    transform: translateY(-6%)

  .label
    display: none

  &:hover
    filter: brightness(1.05)
  
.img_wrapper
  +block_size(28px)
  position: relative
  left: 50%
  transform: translateX(-50%)
  align-content: center
  margin-bottom: 5px

  img, .nav-icon
    +block_size(100%)
    object-fit: cover
  .nav-icon
    display: block
    color: #9aa39e

.navbar__item.active
  .text
    color: $color_primary
    font-weight: $font_weight_bold
  .nav-icon
    color: $color_primary
  &::before
    content: ''
    display: block
    width: 100%
    height: 3px
    background-color: $color_primary
    position: absolute
    top: -1px
    left: 0
    border-radius: 0 0 2px 2px
  &.profile
    .img_wrapper
      border: 2px solid $color_primary

@media screen and (min-width: $layout_desktop)
  .navbar
    top: 0
    bottom: 0
    left: 0
    width: $sidebar_width
    max-width: none
    display: flex
    flex-direction: column
    padding: 24px 16px 20px
    border-right: 1px solid $color_line
    box-shadow: none
    background: #fff

  .navbar__brand
    display: flex
    align-items: center
    gap: 10px
    padding: 4px 12px 22px
    img
      +block_size(36px)
      object-fit: cover
      border-radius: 10px
    span
      font-size: 1.2rem
      font-weight: $font_weight_bold
      color: $color_ink
      letter-spacing: 0.06em

  .navbar__add-button
    position: static
    left: auto
    transform: none
    width: 100%
    height: 46px
    margin-bottom: 18px
    border-radius: 12px
    gap: 6px
    box-shadow: none
    .plus
      font-size: 1.35rem
      transform: none
    .label
      display: inline
      font-size: 0.95rem
      font-weight: $font_weight_semibold
      letter-spacing: 0.04em

  .container
    flex: 1
    flex-direction: column
    align-items: stretch
    gap: 4px

  .navbar__item
    display: flex
    flex: none
    flex-direction: row
    align-items: center
    gap: 12px
    padding: 11px 12px
    border-radius: 12px
    text-align: left
    transition: background-color 0.16s ease

    .img_wrapper
      position: static
      left: auto
      transform: none
      margin: 0
      +block_size(22px)

    .text
      font-size: 0.95rem

    &--spacer
      display: none

    &.profile
      .img_wrapper
        +block_size(28px)

    &:hover
      background: rgba($color_primary, 0.06)

    &.active
      background: rgba($color_primary, 0.1)
      &::before
        width: 3px
        height: 18px
        top: 50%
        left: 0
        transform: translateY(-50%)
        border-radius: 2px
</style>

