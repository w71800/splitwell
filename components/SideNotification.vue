<template lang="pug">
.side-notification(
  :class="{ showing: isShowing, success: config.style === 'success', error: config.style === 'error' }"
  )
  .content
    .icon
      img(:src="config.icon")
    .text {{ config.text }}
  .progress
    .bar
</template>

<script setup lang="ts">
import { computed, inject  } from 'vue'

const isSuccess = inject<Ref<boolean>>('isProcessSuccess')
const isShowing = inject<Ref<boolean>>('isNotificationShowing')
const notificationText = inject<Ref<string | null>>('notificationText')

const config = computed(() => {
  const success = isSuccess!.value
  return {
    text: notificationText?.value || (success ? '處理成功！' : '處理失敗！'),
    style: success ? 'success' : 'error',
    icon: success ? '/notification/success.png' : '/notification/error.png'
  }
})

</script>

<style scoped lang="sass">
@keyframes start
  0%
    width: 101%
  100%
    width: 0

@keyframes fadeinout
  0%
    opacity: 0
    transform: translateY(20px)
  20%
    opacity: 1
    transform: translateY(0px)
  50%
    opacity: 1
    transform: translateY(0px)
  80%
    opacity: 1
    transform: translateY(0px)
  100%
    opacity: 0
    transform: translateY(20px)

.side-notification
  position: fixed
  top: 20px
  right: 20px
  max-width: calc(100vw - 40px)
  background-color: #fff
  border: 1px solid $color_line
  border-radius: 14px
  overflow: hidden
  box-shadow: 0 12px 32px rgba(40, 61, 54, 0.12)
  opacity: 0
  transform: translateY(12px)
  z-index: 999
  pointer-events: none

.content
  display: flex
  align-items: center
  justify-content: center
  gap: 15px
  padding: 10px 15px

  
.text
  font-size: 1.1rem
  font-weight: $font-weight-bold
  line-height: 1.35
  color: $color_ink
  top: 1px // 視覺微調


.icon
  +block_size(30px)
  border-radius: 50%
  display: flex
  align-items: center
  justify-content: center
  background-color: var(--theme-bg)
  img
    +block_size(60%)
    object-fit: contain


.bar
  height: 6px
  width: 101%
  background-color: var(--theme-color)

  
.progress.start
  animation: start 2s linear forwards


.success
  --theme-color: #{$color_success}
  --theme-bg: #{$color_success_bg}
  .icon
    img
      transform: translateY(2px)

.error
  --theme-color: #{$color_error}
  --theme-bg: #{$color_error_bg}


.side-notification.showing
  animation: fadeinout 2.5s cubic-bezier(0.36, 0, 0.76, 1.39) forwards
  .progress
    animation: start 1.4s linear forwards
    animation-delay: .5s
</style>
