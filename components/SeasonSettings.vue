<template lang="pug">
section.appearance(aria-label="外觀設定")
  h2 外觀主題
  .modes(role="group" aria-label="切換方式")
    button(type="button" :aria-pressed="automatic" @click="chooseTheme('auto')") 自動
    button(type="button" :aria-pressed="!automatic" @click="chooseTheme(active)") 隨心所欲
  p {{ automatic ? '每年 12 月 1 日至 26 日自動套用聖誕主題。' : '點選主題圖示，即可切換主題。' }}
  .themes(role="group" aria-label="主題配色" :class="{ muted: automatic }")
    button(v-for="theme in themes" :key="theme.id" type="button" :disabled="automatic" :aria-pressed="active === theme.id" @click="chooseTheme(theme.id)")
      span.swatch(:class="theme.id" aria-hidden="true")
        svg.snowdrift(v-if="theme.id === 'christmas'" viewBox="0 -3 70 70" focusable="false")
          path(d="M-1 51Q9 43 22 51T46 50Q59 43 71 50V71H-1Z" fill="#E4EEE9" stroke="#BFD3BF")
          path(d="M-1 57Q14 50 30 56T54 55Q63 51 71 55V71H-1Z" fill="#FFFFFF" stroke="#CDDFD7")
        img(:src="theme.icon" alt="")
        span.tick(v-if="active === theme.id") ✓
      | {{ theme.label }}
  .snow-toggle(v-if="christmas")
    UiSwitch(v-model="snowEnabled" label="飄雪效果")
</template>
<script setup lang="ts">
import UiSwitch from './UiSwitch.vue'
import { computed } from 'vue'
import { chooseTheme, themeChoice, snowEnabled, christmas } from '@/composables/season'

const automatic = computed(() => themeChoice.value === 'auto')
const active = computed(() => christmas.value ? 'christmas' : 'classic')
const themes = [
  { id: 'classic', icon: '/brand/mark.svg', label: '經典尤加利綠' },
  { id: 'christmas', icon: '/brand/christmas/holly.svg', label: '北歐森林聖誕' }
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
  display: grid
  place-items: center
  img
    width: 100%
  &.classic
    background: #527D70
  &.christmas
    background: #FAF7EF
    box-shadow: inset 0 0 0 1px #C9A66388
    img
      width: 72%
      transform: translateY(-4px)
  .snowdrift
    position: absolute
    inset: 1px
    width: 70px
    height: 70px
    clip-path: circle(50%)
    pointer-events: none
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
.snow-toggle
  margin-top: 18px
  padding-top: 10px
  border-top: 1px solid var(--sw-line)
</style>
