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
    .icons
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
import { christmas, celebrateSettlement } from '@/composables/season'
import { useToast } from '@/utils/composable'

definePageMeta({ layout: false })

const icons = [['wallet', '帳本'], ['members', '朋友'], ['group', '群組'], ['receipt', '帳目總表'], ['bell', '通知'], ['settings', '設定']] as const
const showToast = useToast()
function settle() {
  showToast('success', '已完成結算')
  celebrateSettlement()
}
</script>
<style scoped lang="sass">
main.winter
  min-height: 100vh
  padding: 48px 16px
  background: var(--sw-page)
  color: var(--sw-body)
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
