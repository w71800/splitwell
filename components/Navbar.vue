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
  Teleport(v-if="route.path !== '/auth'" to="body" :disabled="isDesktop")
    NuxtLink.navbar__bell(
      to="/notifications"
      :class="{ active: route.path.startsWith('/notifications') }"
      :aria-label="unreadCount ? `通知，${unreadCount} 則未讀` : '通知'"
    )
      svg(viewBox="0 0 24 24" fill="currentColor" aria-hidden="true")
        path(d="M12 2a6 6 0 0 0-6 6v3.1L4.3 14.2A1.5 1.5 0 0 0 5.4 16.5h13.2a1.5 1.5 0 0 0 1.1-2.3L18 11.1V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 2.8-2H9.2A3 3 0 0 0 12 22z")
      span.label 通知
      span.badge(v-if="unreadCount") {{ unreadCount > 99 ? '99+' : unreadCount }}
  .navbar__add-button(@click="handleAddNewRecord")
    span.plus +
    span.label 新增帳目
  .container(ref="navListRef")
    .navbar__indicator(
      aria-hidden="true"
      :class="{ 'is-shown': indicatorShown, 'is-animated': indicatorAnimated }"
      :style="indicatorStyle"
    )
    .navbar__item(
      v-for="item in navItems" 
      :key="item.path || 'spacer'"
      :ref="(el) => setItemRef(item.path, el)"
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

<script lang="ts">
// 換 layout 時 Navbar 會重掛，保留上次分頁當滑動起點
let sharedFromPath: string | null = null
</script>

<script setup lang="ts">
import { inject } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useEditorStore } from '@/store/editor';
import { useUserDataStore } from '@/store/userData';
import { useNotificationsStore } from '@/store/notifications';

const route = useRoute()
const isDesktop = useMediaQuery('(min-width: 1024px)')
const handleAddNewRecord = inject('handleAddNewRecord')
const { unreadCount } = storeToRefs(useNotificationsStore())

const userDataStore = useUserDataStore()
const editorStore = useEditorStore()

const { id: userId, displayName, avatar } = storeToRefs(userDataStore)
const { editorMode } = storeToRefs(editorStore)
console.log(avatar);



const navItems = computed(() => [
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
  { spacer: true, path: '' },
  { 
    name: '帳目總表', 
    path: '/records',
  },
  { 
    name: '帳戶', 
    path: '/account', 
    icon: {
      active: avatar.value ?? '/avatars/default.png',
      inactive: avatar.value ?? '/avatars/default.png'
    }
  },
])

const isActive = (pathString?: string) => !!pathString && route.path.includes(pathString)

const navListRef = ref<HTMLElement | null>(null)
const itemElements = new Map<string, HTMLElement>()
const indicatorShown = ref(false)
const indicatorAnimated = ref(false)
const indicatorBox = ref({ x: 0, y: 0, w: 0, h: 0 })
const indicatorStyle = computed(() => ({
  '--x': `${indicatorBox.value.x}px`,
  '--y': `${indicatorBox.value.y}px`,
  '--w': `${indicatorBox.value.w}px`,
  '--h': `${indicatorBox.value.h}px`,
}))

const activePath = computed(() => navItems.value.find(item => isActive(item.path))?.path ?? null)

let pendingFrom: string | null = null
let resizeObserver: ResizeObserver | null = null
let resizeTimer = 0

function setItemRef(path: string | undefined, el: unknown) {
  if (!path) return
  if (el instanceof HTMLElement) itemElements.set(path, el)
  else itemElements.delete(path)
}

function measure(path: string) {
  const container = navListRef.value
  const el = itemElements.get(path)
  if (!container || !el) return null
  const containerRect = container.getBoundingClientRect()
  const rect = el.getBoundingClientRect()
  return {
    x: rect.left - containerRect.left,
    y: rect.top - containerRect.top,
    w: rect.width,
    h: rect.height,
  }
}

function place(path: string) {
  const box = measure(path)
  if (box) indicatorBox.value = box
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

async function playIntro(from: string | null, to: string) {
  const canSlide = !!from && from !== to && itemElements.has(from) && !prefersReducedMotion()
  indicatorAnimated.value = false
  place(canSlide ? from : to)
  indicatorShown.value = true
  await nextTick()
  if (!canSlide || activePath.value !== to) {
    indicatorAnimated.value = !prefersReducedMotion()
    return
  }
  navListRef.value?.getBoundingClientRect()
  await new Promise(requestAnimationFrame)
  if (activePath.value !== to) return
  indicatorAnimated.value = true
  await new Promise(requestAnimationFrame)
  if (activePath.value !== to) return
  place(to)
}

function bindResize() {
  if (!navListRef.value || resizeObserver) return
  resizeObserver = new ResizeObserver(() => {
    const path = activePath.value
    if (!path) return
    const next = measure(path)
    if (!next) return
    const prev = indicatorBox.value
    const same = Math.abs(next.x - prev.x) < 0.5
      && Math.abs(next.y - prev.y) < 0.5
      && Math.abs(next.w - prev.w) < 0.5
      && Math.abs(next.h - prev.h) < 0.5
    if (same) return
    indicatorAnimated.value = false
    indicatorBox.value = next
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      indicatorAnimated.value = !prefersReducedMotion()
    }, 120)
  })
  resizeObserver.observe(navListRef.value)
}

watch(activePath, (next, prev) => {
  pendingFrom = prev ?? null
  queueMicrotask(() => {
    pendingFrom = null
  })
  nextTick(() => {
    if (!navListRef.value) return
    if (!next) {
      indicatorShown.value = false
      return
    }
    if (!itemElements.has(next)) return
    if (!prev || !indicatorShown.value) {
      indicatorAnimated.value = false
      place(next)
      indicatorShown.value = true
      nextTick(() => {
        indicatorAnimated.value = !prefersReducedMotion()
      })
      return
    }
    indicatorAnimated.value = !prefersReducedMotion()
    place(next)
  })
})

onMounted(async () => {
  await nextTick()
  const to = activePath.value
  if (!to) {
    bindResize()
    return
  }
  await playIntro(sharedFromPath, to)
  bindResize()
})

onBeforeUnmount(() => {
  sharedFromPath = pendingFrom ?? activePath.value
  resizeObserver?.disconnect()
  window.clearTimeout(resizeTimer)
})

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
    z-index: 1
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
      transition: color 0.35s ease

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
    transition: border-color 0.35s ease

.container
  position: relative
  display: flex
  align-items: flex-end

$nav-shift: 0.42s cubic-bezier(0.22, 1, 0.36, 1)

.navbar__indicator
  position: absolute
  top: -1px
  left: 0
  z-index: 0
  width: var(--w)
  height: 3px
  pointer-events: none
  background: $color_primary
  border-radius: 0 0 2px 2px
  transform: translate3d(var(--x), var(--y), 0)
  opacity: 0

  &.is-shown
    opacity: 1

  &.is-animated
    transition: transform $nav-shift, width $nav-shift

.navbar__bell
  position: fixed
  z-index: 995
  top: 16px
  left: calc(50% + min(#{$max_width}, 100vw) / 2 - 52px)
  width: 40px
  height: 40px
  border-radius: 50%
  border: 1px solid $color_line
  background: #fff
  color: $color_ink
  display: flex
  align-items: center
  justify-content: center
  box-shadow: 0 8px 20px rgba(28, 48, 38, 0.08)
  svg
    width: 20px
    height: 20px
  .label
    display: none
  .badge
    position: absolute
    top: -4px
    right: -4px
    min-width: 18px
    height: 18px
    padding: 0 5px
    border-radius: 999px
    background: $color_secondary
    color: #fff
    font-size: 0.68rem
    font-weight: $font_weight_bold
    display: flex
    align-items: center
    justify-content: center
  &.active
    color: $color_primary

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
    transition: color 0.35s ease

.navbar__item.active
  .text
    color: $color_primary
    font-weight: $font_weight_bold
  .nav-icon
    color: $color_primary
  &.profile
    .img_wrapper
      border-color: $color_primary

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

  .navbar__bell
    position: static
    left: auto
    width: 100%
    height: auto
    margin-bottom: 8px
    padding: 11px 12px
    border: none
    border-radius: 12px
    box-shadow: none
    justify-content: flex-start
    gap: 12px
    background: transparent
    svg
      width: 22px
      height: 22px
      flex-shrink: 0
    .label
      display: inline
      font-size: 0.95rem
      font-weight: $font_weight_medium
    .badge
      position: static
      margin-left: auto
    &:hover
      background: rgba($color_primary, 0.06)
    &.active
      background: rgba($color_primary, 0.1)
      .label
        color: $color_primary
        font-weight: $font_weight_bold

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

    &:hover:not(.active)
      background: rgba($color_primary, 0.06)

@media screen and (min-width: $layout_desktop)
  .navbar__indicator
    top: 0
    height: var(--h)
    background: rgba($color_primary, 0.1)
    border-radius: 12px

    &.is-animated
      transition: transform $nav-shift, width $nav-shift, height $nav-shift

    &::after
      content: ''
      position: absolute
      left: 0
      top: 50%
      width: 3px
      height: 18px
      border-radius: 2px
      background: $color_primary
      transform: translateY(-50%)

@media (prefers-reduced-motion: reduce)
  .navbar__indicator
    transition: none !important
  .nav-icon,
  .navbar__item .text,
  .navbar__item.profile .img_wrapper
    transition: none !important
</style>

