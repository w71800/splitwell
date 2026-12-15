<!-- 
  @todo 
  - 點入朋友或群組之後，會跳轉到對應的詳細頁面，並條列出所有相關的帳目。裡面會抓到該朋友/群組的資訊（可能要從 store 中抓取？或者動態從 api 中取得並做計算？）
-->

<template lang="pug">
.list-item
  nuxt-link(:to="`/${sourcePath}/${id}`")
    .list-item__icon
      img(:src="avatar")
    .list-item__title
      h3 {{ title }}
</template>

<script setup lang="ts">
const { path } = useRoute()
const sourcePath = path.split('/')[1]
const props = defineProps<{
  id: string | number
  avatar: string
  name: string
}>()

const { id, avatar, name: title } = props
</script>

<style lang="sass" scoped>
.list-item
  padding: 12px 4px
  border-bottom: 1px solid $color_line
  color: $color_text
  border-radius: 14px
  transition: background-color 0.16s ease
  &:hover
    background: rgba($color_primary, 0.06)
  & a
    width: 100%
    display: flex
    align-items: center
    &::after
      content: ""
      width: 7px
      height: 7px
      margin-left: 12px
      border-top: 1.5px solid #c5cdc8
      border-right: 1.5px solid #c5cdc8
      transform: rotate(45deg)
      flex-shrink: 0
  &__icon
    width: 44px
    height: 44px
    border-radius: 50%
    overflow: hidden
    margin-right: 14px
    flex-shrink: 0
    background: #f3f6f4
    img
      width: 100%
      height: 100%
      object-fit: cover
  &__title
    flex: 1
    h3
      font-size: 1rem
      font-weight: $font_weight_semibold
      color: $color_ink

@media screen and (min-width: $layout_desktop)
  .list-item
    padding: 14px 16px
    border: 1px solid transparent
    border-bottom: 1px solid transparent
    background: #f7faf8
    &:hover
      background: #fff
      border-color: rgba($color_primary, 0.28)
      box-shadow: 0 8px 22px rgba(28, 48, 38, 0.06)
</style>