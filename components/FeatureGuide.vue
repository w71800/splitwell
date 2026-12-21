<template lang="pug">
.guide(v-if="visible")
  .card
    p.title 開啟系統通知
    p.body 有新的帳目、結算或好友邀請時，就算沒打開分得好，也可以收到通知。
    p.hint(v-if="iosHint") iPhone 或 iPad 請先到「設定 › 系統通知」，依說明把分得好加入主畫面，再從主畫面圖示打開。
    p.error(v-if="error") {{ error }}
    .actions
      button.close(type="button" @click="dismiss") 關閉
      button.enable(
        v-if="!iosHint && supported"
        type="button"
        :disabled="busy"
        @click="enable"
      ) 開啟通知
</template>

<script setup lang="ts">
import { closePrompt, enablePushSubscription, loadDismissedPromptIds } from '@/composables/push'
import { canUseWebPush, needsIosHomeScreen } from '@/utils/pushSupport'
import { WEB_PUSH_PROMPT_ID } from '@/utils/promptId'
import useAuth from '@/composables/auth'

const { isAuthenticated } = useAuth()
const visible = ref(false)
const busy = ref(false)
const error = ref('')
const supported = computed(() => canUseWebPush())
const iosHint = computed(() => needsIosHomeScreen())

const refresh = async () => {
  visible.value = false
  error.value = ''
  if (!isAuthenticated.value) return
  try {
    const ids = await loadDismissedPromptIds()
    visible.value = !ids.includes(WEB_PUSH_PROMPT_ID)
  } catch (err) {
    console.error(err)
  }
}

const dismiss = async () => {
  error.value = ''
  try {
    await closePrompt(WEB_PUSH_PROMPT_ID)
    visible.value = false
  } catch (err) {
    error.value = err instanceof Error ? err.message : '無法關閉這則引導'
  }
}

const enable = async () => {
  busy.value = true
  error.value = ''
  try {
    await enablePushSubscription()
    await closePrompt(WEB_PUSH_PROMPT_ID)
    visible.value = false
  } catch (err) {
    error.value = err instanceof Error ? err.message : '無法開啟系統通知'
  } finally {
    busy.value = false
  }
}

watch(isAuthenticated, () => {
  refresh()
}, { immediate: true })
</script>

<style scoped lang="sass">
.guide
  position: fixed
  left: 16px
  right: 16px
  top: 16px
  z-index: 120
  display: flex
  justify-content: center
  pointer-events: none

.card
  pointer-events: auto
  width: min(100%, 420px)
  padding: 16px
  border: 1px solid $color_line
  border-radius: 18px
  background: #fff
  box-shadow: 0 12px 32px rgba(40, 61, 54, 0.12)

.title
  color: $color_ink
  font-weight: $font_weight_semibold

.body,
.hint
  margin-top: 6px
  color: $color_text
  font-size: 0.92rem
  line-height: 1.45

.error
  margin-top: 8px
  color: $color_danger
  font-size: 0.85rem

.actions
  display: flex
  justify-content: flex-end
  gap: 8px
  margin-top: 14px

.close,
.enable
  border: none
  border-radius: 999px
  padding: 8px 14px
  font-weight: $font_weight_semibold
  cursor: pointer

.close
  background: $color_soft
  color: $color_ink

.enable
  +press_primary
  &:disabled
    opacity: 0.7
    cursor: default

@media screen and (min-width: $layout_desktop)
  .guide
    left: calc(#{$sidebar_width} + 24px)
    right: 24px
    top: 24px
</style>
