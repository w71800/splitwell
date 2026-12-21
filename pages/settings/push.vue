<template lang="pug">
.page
  section.panel
    p.push-status {{ pushStatusText }}
    p.form-error(v-if="pushError") {{ pushError }}
    button.push-toggle(
      v-if="pushSupported"
      type="button"
      :disabled="pushBusy"
      @click="togglePush"
    ) {{ pushEnabled ? '關閉系統通知' : '開啟系統通知' }}
  section.panel(v-if="showHomeScreenHelp")
    p.section-title 加入主畫面
    p.home-copy(v-if="homeScreenReady") 已從主畫面開啟。iPhone 或 iPad 需要這樣才能收到系統通知。
    ol.home-steps(v-else)
      li 用 Safari 開啟本站
      li 點分享
      li 選「加入主畫面」
      li 從主畫面的「分得好」圖示打開
      li 再開啟系統通知
</template>

<script setup lang="ts">
import { fetchVapidPublicKey } from '@/utils/api'
import { currentPushSubscription, disablePushSubscription, enablePushSubscription } from '@/composables/push'
import { canUseWebPush, isIosDevice, isStandaloneDisplay, needsIosHomeScreen } from '@/utils/pushSupport'

onMounted(() => {
  refreshPushState()
})

const pushSupported = ref(false)
const pushEnabled = ref(false)
const pushBusy = ref(false)
const pushError = ref('')
const vapidReady = ref(false)
const homeScreenReady = ref(false)
const showHomeScreenHelp = computed(() => isIosDevice())
const pushStatusText = computed(() => {
  if (!pushSupported.value) return '此瀏覽器不支援系統通知'
  if (!vapidReady.value) return '尚未設定推播金鑰'
  if (needsIosHomeScreen()) return '請先加入主畫面，再從主畫面圖示開啟通知'
  if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
    return '系統已拒絕通知，請到系統或瀏覽器設定重新允許'
  }
  return pushEnabled.value ? '這台裝置已開啟系統通知' : '這台裝置尚未開啟系統通知'
})

const refreshPushState = async () => {
  pushError.value = ''
  pushSupported.value = canUseWebPush()
  homeScreenReady.value = isStandaloneDisplay()
  vapidReady.value = false
  pushEnabled.value = false
  if (!pushSupported.value) return
  try {
    await fetchVapidPublicKey()
    vapidReady.value = true
  } catch {
    vapidReady.value = false
  }
  const subscription = await currentPushSubscription().catch(() => null)
  pushEnabled.value = Boolean(subscription) && Notification.permission === 'granted'
}

const togglePush = async () => {
  pushBusy.value = true
  pushError.value = ''
  try {
    if (needsIosHomeScreen()) {
      pushError.value = '請先依下方說明把分得好加入主畫面'
      return
    }
    if (pushEnabled.value) await disablePushSubscription()
    else await enablePushSubscription()
    await refreshPushState()
  } catch (error) {
    pushError.value = error instanceof Error ? error.message : '無法更新系統通知'
  } finally {
    pushBusy.value = false
  }
}
</script>

<style scoped lang="sass">
.page
  display: flex
  flex-direction: column
  gap: 12px
  width: min(100%, 420px)
  margin: 0 auto
  padding: 16px 0 108px

.panel
  padding: 18px 20px
  border: 1px solid $color_line
  border-radius: 20px
  background: #fff

.section-title
  margin: 0
  color: $color_ink
  font-size: 0.92rem
  font-weight: $font_weight_semibold

.push-status
  color: $color_text
  font-size: 0.9rem
  line-height: 1.45

.home-copy
  margin-top: 8px
  color: $color_text
  font-size: 0.9rem
  line-height: 1.45

.form-error
  margin-top: 8px
  padding: 8px 12px
  font-size: 0.85rem
  +status_error

.push-toggle
  margin-top: 12px
  padding: 8px 18px
  border: none
  border-radius: 999px
  font-weight: $font_weight_semibold
  cursor: pointer
  +press_primary
  &:disabled
    cursor: default
    opacity: 0.7

.home-steps
  margin: 8px 0 0
  padding-left: 1.2em
  color: $color_text
  font-size: 0.9rem
  line-height: 1.55

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 36px
</style>
