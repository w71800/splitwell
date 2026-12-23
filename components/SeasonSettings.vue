<template lang="pug">
section.appearance(aria-label="外觀設定")
  h2 外觀主題
  .modes(role="group" aria-label="切換方式")
    button(type="button" :aria-pressed="automatic" @click="themeChoice = 'auto'") 自動
    button(type="button" :aria-pressed="!automatic" @click="themeChoice = active") 隨心所欲
  p {{ automatic ? '每年 12 月 1 日至 26 日自動套用聖誕主題。' : '點選配色圈，即可切換主題。' }}
  .themes(role="group" aria-label="主題配色" :class="{ muted: automatic }")
    button(v-for="theme in themes" :key="theme.id" type="button" :disabled="automatic" :aria-pressed="active === theme.id" @click="themeChoice = theme.id")
      span.swatch(:class="theme.id" aria-hidden="true")
        span.tick(v-if="active === theme.id") ✓
      | {{ theme.label }}
  button.snow-toggle(v-if="christmas" type="button" role="switch" :aria-checked="snowEnabled" @click="snowEnabled = !snowEnabled")
    | 飄雪效果
    span.track(aria-hidden="true")
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { themeChoice, snowEnabled, christmas } from '@/composables/season'

const automatic = computed(() => themeChoice.value === 'auto')
const active = computed(() => christmas.value ? 'christmas' : 'classic')
const themes = [
  { id: 'classic', label: '經典尤加利綠' },
  { id: 'christmas', label: '北歐森林聖誕' }
] as const
</script>
<style scoped lang="sass">
.appearance
  width: 100%
  padding: 20px 16px
  background: var(--sw-panel)
  color: var(--sw-body)
  border: 1px solid var(--sw-line)
  border-radius: 20px
  h2
    font-size: 16px
    margin-bottom: 14px
  button
    background: transparent
    color: inherit
    font: inherit
    border: none
    cursor: pointer
    &:focus-visible
      outline: 2px solid var(--sw-link)
      outline-offset: 3px
  p
    font-size: 13px
    margin: 12px 0 20px
    line-height: 1.6
    color: var(--sw-muted)
.modes, .themes
  display: grid
  grid-template-columns: repeat(2, 1fr)
  font-size: 14px
.modes
  padding: 4px
  border-radius: 14px
  background: var(--sw-selected)
  button
    border-radius: 11px
    min-height: 44px
    &[aria-pressed=true]
      color: var(--sw-on-action)
      background: var(--sw-action)
.themes
  &.muted
    filter: grayscale(1)
    opacity: .55
  button
    display: grid
    justify-items: center
    gap: 14px
    padding: 6px 0
    &:disabled
      cursor: default
    &[aria-pressed=true] .swatch
      outline: 2px solid var(--sw-link)
      outline-offset: 3px
.swatch
  width: 72px
  height: 72px
  border-radius: 50%
  box-shadow: inset 0 0 0 1px #283d3614
  &.classic
    background: conic-gradient(from 215deg, #527D70 0% 35%, #3D6357 35% 53%, #C3D8C8 53% 76%, #E7EFE9 76% 89%, #F5F7F3 89% 100%)
  &.christmas
    background: conic-gradient(from 215deg, #2F604D 0% 35%, #214638 35% 53%, #BFD3BF 53% 67%, #FAF7EF 67% 79%, #C9A663 79% 88%, #A33E42 88% 100%)
  .tick
    position: absolute
    bottom: -4px
    right: -4px
    width: 24px
    height: 24px
    line-height: 20px
    border-radius: 50%
    border: 2px solid var(--sw-panel)
    color: var(--sw-on-action)
    background: var(--sw-action)
.appearance .snow-toggle
  display: flex
  align-items: center
  justify-content: space-between
  width: 100%
  margin-top: 18px
  padding: 18px 0 0
  border-top: 1px solid var(--sw-line)
  .track
    width: 46px
    height: 28px
    border-radius: 16px
    background: var(--sw-muted)
    &::after
      content: ''
      display: block
      margin: 3px
      width: 22px
      height: 22px
      border-radius: 50%
      background: var(--sw-panel)
  &[aria-checked=true] .track
    background: var(--sw-action)
    &::after
      transform: translateX(18px)
</style>
