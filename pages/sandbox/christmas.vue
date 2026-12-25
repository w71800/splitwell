<template lang="pug">
main.winter
  section
    .heading
      BrandMark.logo(mode="nav")
      h1 北歐森林聖誕
    SettingsGroup
      SettingsRow(to="/settings/appearance" icon="palette" label="外觀設定")
    SeasonSettings
    p 使用本機外觀設定，切換後全站同步生效。下方示範不會新增或修改帳目。
    .nav-preview(v-if="christmas" aria-label="手機導覽列預覽")
      SeasonNavSnow(:snowman="true")
      UiIcon.preview-bell(name="bell" festive)
      span.preview-add +
      .preview-tab(v-for="item in tabs" :key="item[0]")
        UiIcon(:name="item[0]" festive)
        | {{ item[1] }}
    .icons(v-else)
      span(v-for="item in icons" :key="item[0]")
        UiIcon(:name="item[0]" :festive="true")
        | {{ item[1] }}
    .scene
      SeasonSnow
      img(v-if="christmas" src="/brand/christmas/branch.svg" alt="")
      BrandMark.spinner(mode="loading")
      span 載入中
    .actions
      button(type="button" @click="showToast('success', '已新增帳目')") 新增成功
      button(type="button" @click="settle") 完成結算
      button(type="button" @click="showToast('warning', '請確認分帳金額')") 金額提醒
      button(type="button" @click="showToast('error', '儲存失敗，請稍後再試')") 儲存失敗
</template>
<script setup lang="ts">
import SeasonNavSnow from '@/components/SeasonNavSnow.vue'
import { christmas, celebrateSettlement } from '@/composables/season'
import { useToast } from '@/utils/composable'

definePageMeta({ layout: false })

const icons = [['wallet', '帳本'], ['members', '朋友'], ['group', '群組'], ['receipt', '帳目總表'], ['bell', '通知'], ['settings', '設定']] as const
const tabs = [icons[1], icons[2], icons[3], icons[5]]
const showToast = useToast()
function settle() {
  showToast('success', '已完成結算')
  celebrateSettlement()
}
</script>
<style scoped lang="sass">
main.winter
  height: 100vh
  height: 100dvh
  overflow-y: auto
  padding: 48px 16px calc(112px + env(safe-area-inset-bottom))
  background: var(--sw-page)
  color: var(--sw-body)
.nav-preview
  margin-top: 82px
  background: var(--sw-panel)
  display: grid
  grid-template-columns: 1fr 1fr 92px 1fr 1fr
  border-radius: 0 0 16px 16px
  pointer-events: none
  .preview-tab
    display: grid
    justify-items: center
    gap: 5px
    padding: 10px 0
    font-size: 12px
    white-space: nowrap
    color: $color_muted
    svg
      width: 28px
      height: 28px
    &:nth-last-child(4)
      color: var(--sw-action)
      box-shadow: inset 0 3px var(--sw-action)
    &:nth-last-child(2)
      grid-column: 4
  .preview-bell
    position: absolute
    top: -50px
    right: 10px
    width: 40px
    height: 40px
    padding: 9px
    border: 1px solid var(--sw-line)
    border-radius: 50%
    background: var(--sw-panel)
  .preview-add
    position: absolute
    left: 50%
    transform: translate(-50%, -42%)
    display: grid
    place-items: center
    width: 78px
    height: 78px
    border-radius: 50%
    background: var(--sw-action)
    color: var(--sw-on-action)
    font-size: 48px
    &::after
      content: ''
      position: absolute
      right: 12px
      top: 12px
      width: 14px
      height: 18px
      background: url('/brand/christmas/star.svg') center / contain no-repeat
section
  max-width: 520px
  margin: auto
  display: grid
  gap: 16px
.heading, .icons
  display: flex
  align-items: center
  gap: 8px
.logo
  width: 60px
  height: 60px
h1
  font-size: 22px
p
  font-size: 14px
  line-height: 1.6
  color: var(--sw-muted)
.icons, .scene
  border-radius: 20px
  background: var(--sw-panel)
.icons
  justify-content: space-around
  padding: 18px 6px
  span
    display: grid
    justify-items: center
    gap: 8px
    font-size: 12px
    color: var(--sw-link)
  svg
    width: 28px
    height: 28px
.scene
  background: var(--sw-selected)
  display: grid
  justify-items: center
  padding: 86px 0 24px
  overflow: hidden
  img
    position: absolute
    left: 0
    top: 0
    width: 34%
  .spinner
    width: 104px
    height: 104px
.actions
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 10px
button
  font-size: 16px
  min-height: 48px
  color: var(--sw-on-action)
  background: var(--sw-action)
  border: 0
  border-radius: 14px
  cursor: pointer
  &:nth-child(n+3)
    color: var(--sw-link)
    background: var(--sw-selected)
</style>
