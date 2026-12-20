<template lang="pug">
.page
  .profile
    .avatar
      .img__wrapper
        img(:src="avatar ?? '/avatars/default.png'" alt="")
      button.icon-button.avatar-edit(type="button" aria-label="更換頭貼" @click="pickAvatar")
        svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
          path(d="M4.8 8.6h2.1l1.1-1.8h8l1.1 1.8h2.1A1.4 1.4 0 0 1 20.6 10v7.2a1.4 1.4 0 0 1-1.4 1.4H4.8a1.4 1.4 0 0 1-1.4-1.4V10a1.4 1.4 0 0 1 1.4-1.4z" stroke-linejoin="round")
          circle(cx="12" cy="13.2" r="2.7")
    input.file(
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      @change="onFile"
    )
    p.greeting 您好
    .name-line
      .name-anchor(:class="{ editing: editingName }")
        h1(v-if="!editingName") {{ displayName }}
        input.field(
          v-else
          ref="nameInput"
          v-model="nameDraft"
          type="text"
          maxlength="40"
          aria-label="識別名稱"
          @keydown.enter.prevent="saveName"
          @keydown.esc.prevent="cancelName"
        )
        .name-actions
          button.icon-button(
            type="button"
            :class="{ save: editingName }"
            :aria-label="editingName ? '儲存名稱' : '修改名稱'"
            :disabled="savingName"
            @click="editingName ? saveName() : startName()"
          )
            svg(v-if="editingName" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M5.5 12.4l4.2 4.2L18.6 7.6" stroke-linecap="round" stroke-linejoin="round")
            svg(v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M4 16.6V20h3.4L19 8.4 15.6 5 4 16.6z" stroke-linejoin="round")
              path(d="M13.6 7l3.4 3.4")
          button.icon-button(
            v-if="editingName"
            type="button"
            aria-label="取消"
            :disabled="savingName"
            @click="cancelName"
          )
            svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
              path(d="M7 7l10 10M17 7L7 17" stroke-linecap="round")
    p.email {{ email }}
    p.form-error(v-if="nameError") {{ nameError }}
    p.form-error(v-if="avatarError && !cropFile") {{ avatarError }}
    form.password-form(@submit.prevent="savePassword")
      p.section-title 更改密碼
      input.password-field(
        v-model="passwordForm.currentPassword"
        type="password"
        placeholder="目前密碼"
        autocomplete="current-password"
      )
      input.password-field(
        v-model="passwordForm.newPassword"
        type="password"
        placeholder="新密碼"
        autocomplete="new-password"
      )
      input.password-field(
        v-model="passwordForm.confirmPassword"
        type="password"
        placeholder="再輸入一次新密碼"
        autocomplete="new-password"
      )
      p.form-error(v-if="passwordError") {{ passwordError }}
      button.password-submit(type="submit" :disabled="savingPassword") 更新密碼
    section.push-settings
      p.section-title 系統通知
      p.push-status {{ pushStatusText }}
      p.form-error(v-if="pushError") {{ pushError }}
      button.push-toggle(
        v-if="pushSupported"
        type="button"
        :disabled="pushBusy"
        @click="togglePush"
      ) {{ pushEnabled ? '關閉系統通知' : '開啟系統通知' }}
      .home-screen(v-if="showHomeScreenHelp")
        p.section-title 加入主畫面
        p.home-copy(v-if="homeScreenReady") 已從主畫面開啟。iPhone 或 iPad 需要這樣才能收到系統通知。
        ol.home-steps(v-else)
          li 用 Safari 開啟本站
          li 點分享
          li 選「加入主畫面」
          li 從主畫面的「分得好」圖示打開
          li 再開啟系統通知
    NuxtLink.admin(v-if="role === 'admin'" to="/admin") 後台
    .signout(@click="handleSignout") 登出
  AvatarCropper(
    v-if="cropFile"
    :file="cropFile"
    :saving="savingAvatar"
    :error="avatarError"
    @cancel="closeCrop"
    @confirm="saveAvatar"
  )
</template>

<script setup lang="ts">
import useAuth from '@/composables/auth'
import { useRouter } from 'vue-router'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { useNotificationsStore } from '@/store/notifications'
import { changePassword, fetchVapidPublicKey, updateProfile } from '@/utils/api'
import AvatarCropper from '@/components/AvatarCropper.vue'
import { currentPushSubscription, disablePushSubscription, enablePushSubscription } from '@/composables/push'
import { canUseWebPush, isIosDevice, isStandaloneDisplay, needsIosHomeScreen } from '@/utils/pushSupport'

const router = useRouter()
const { clearToken } = useAuth()
onMounted(() => {
  refreshPushState()
})
const isLoading = inject('isLoading') as Ref<boolean>
const userDataStore = useUserDataStore()

const { displayName, email, avatar, role } = storeToRefs(userDataStore)
const fileInput = ref<HTMLInputElement | null>(null)
const cropFile = ref<File | null>(null)
const editingName = ref(false)
const nameDraft = ref('')
const nameInput = ref<HTMLInputElement | null>(null)
const savingName = ref(false)
const savingAvatar = ref(false)
const nameError = ref('')
const avatarError = ref('')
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
const passwordError = ref('')
const savingPassword = ref(false)
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const startName = async () => {
  nameDraft.value = displayName.value
  nameError.value = ''
  editingName.value = true
  await nextTick()
  nameInput.value?.focus()
  nameInput.value?.select()
}

const cancelName = () => {
  editingName.value = false
  nameError.value = ''
}

const saveName = async () => {
  savingName.value = true
  nameError.value = ''
  try {
    userDataStore.$state = await updateProfile({ displayName: nameDraft.value })
    editingName.value = false
    await useRecordsStore().loadRecords().catch(() => {})
  } catch (error) {
    nameError.value = error instanceof Error ? error.message : '無法儲存名稱'
  } finally {
    savingName.value = false
  }
}

const pickAvatar = () => fileInput.value?.click()

const onFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    nameError.value = ''
    avatarError.value = '請選擇圖片'
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    avatarError.value = '圖片請小於 8MB'
    return
  }
  avatarError.value = ''
  cropFile.value = file
}

const closeCrop = () => {
  if (savingAvatar.value) return
  cropFile.value = null
  avatarError.value = ''
}

const saveAvatar = async (nextAvatar: string) => {
  savingAvatar.value = true
  avatarError.value = ''
  try {
    userDataStore.$state = await updateProfile({ avatar: nextAvatar })
    cropFile.value = null
    await useRecordsStore().loadRecords().catch(() => {})
  } catch (error) {
    avatarError.value = error instanceof Error ? error.message : '無法儲存頭貼'
  } finally {
    savingAvatar.value = false
  }
}

const clearSystemData = async (): Promise<boolean> => {
  try {
    await Promise.all([
      clearToken(),
      useRecordsStore().clearRecords(),
      useUserDataStore().clearUserData(),
      useNotificationsStore().clear()
    ])
    return true
  } catch (error) {
    console.error("清除資料失敗", error)
    return false
  }
}

const savePassword = async () => {
  passwordError.value = ''
  if (!passwordForm.currentPassword || !passwordForm.newPassword) {
    passwordError.value = '請輸入目前密碼和新密碼'
    return
  }
  if (passwordForm.newPassword.length < 4) {
    passwordError.value = '密碼至少要 4 個字'
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordError.value = '兩次輸入的密碼不一致'
    return
  }

  savingPassword.value = true
  try {
    await changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
    await clearSystemData()
    router.push('/auth')
  } catch (error) {
    passwordError.value = error instanceof Error ? error.message : '無法更新密碼'
  } finally {
    savingPassword.value = false
  }
}

const handleSignout = async () => {
  const confirm = window.confirm('確定要登出嗎？')
  if (confirm) {
    try {
      isLoading.value = true
      await clearSystemData()
      router.push('/auth')
    } catch (error) {
      alert(`登出失敗，請稍後再試：${error}`)
    } finally {
      setTimeout(() => {
        isLoading.value = false
      }, 1000)
    }
  }
}
</script>

<style scoped lang="sass">
.page
  display: flex
  justify-content: center
  align-items: center
  min-height: calc(100vh - 160px)
  padding: 36px 0 96px

.profile
  width: min(100%, 420px)
  padding: 36px 28px 28px
  text-align: center
  border: 1px solid $color_line
  border-radius: 24px
  background: linear-gradient(180deg, rgba($color_primary, 0.1), #fff 42%)

.greeting
  margin-top: 18px
  font-size: 0.85rem
  font-weight: $font_weight_medium
  letter-spacing: 0.08em
  color: $color_muted

h1
  font-size: 1.7rem
  font-weight: $font_weight_bold
  line-height: 1.2
  color: $color_ink

.name-line
  display: flex
  justify-content: center
  margin-top: 4px

.name-anchor
  position: relative
  &.editing
    width: 50%

.name-actions
  position: absolute
  top: 50%
  left: calc(100% + 8px)
  transform: translateY(-50%)
  display: flex
  gap: 6px

.avatar
  position: relative
  width: 112px
  margin: 0 auto

.img__wrapper
  +block_size(112px)
  border-radius: 50%
  overflow: hidden
  border: 4px solid #fff
  background: transparent
  box-shadow: 0 0 0 3px rgba($color_primary, 0.85), 0 12px 28px rgba(40, 61, 54, 0.14)
  img
    +block_size(100%)
    object-fit: cover

.avatar-edit
  position: absolute
  right: -4px
  bottom: -4px
  z-index: 1

.icon-button
  display: flex
  align-items: center
  justify-content: center
  flex-shrink: 0
  width: 32px
  height: 32px
  padding: 0
  line-height: 0
  border: 1px solid $color_line
  border-radius: 50%
  background: #fff
  color: $color_muted
  box-shadow: 0 1px 2px rgba(40, 61, 54, 0.06)
  cursor: pointer
  svg
    display: block
    width: 16px
    height: 16px
  &:disabled
    background: $color_soft
    color: $color_ink
    opacity: 1
    cursor: default
  &.save
    background: $color_primary
    border-color: transparent
    color: #fff
    &:hover:not(:disabled)
      background: $color_dark
    &:active:not(:disabled)
      background: $color_action_pressed
    &:disabled
      background: $color_soft
      color: $color_ink

.file
  display: none

.field
  display: block
  width: 100%
  padding: 0
  border: none
  border-bottom: 1px solid $color_line
  background: transparent
  color: $color_ink
  font-size: 1.7rem
  font-weight: $font_weight_bold
  line-height: 1.2
  text-align: center

.form-error
  margin-top: 8px
  padding: 8px 12px
  font-size: 0.85rem
  +status_error

.email
  margin-top: 6px
  color: $color_muted

.password-form
  display: flex
  flex-direction: column
  gap: 10px
  margin-top: 22px
  text-align: left

.section-title
  margin: 0
  color: $color_ink
  font-size: 0.92rem
  font-weight: $font_weight_semibold
  text-align: center

.password-field
  width: 100%
  padding: 10px 12px
  border: 1px solid $color_line
  border-radius: 12px
  background: #fff
  color: $color_ink
  font-size: 16px

.password-submit
  margin-top: 4px
  padding: 8px 18px
  border: none
  border-radius: 999px
  font-weight: $font_weight_semibold
  cursor: pointer
  +press_primary
  &:disabled
    cursor: default
    opacity: 0.7

.push-settings
  margin-top: 28px
  text-align: left

.push-status,
.home-copy
  margin-top: 8px
  color: $color_text
  font-size: 0.9rem
  line-height: 1.45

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

.home-screen
  margin-top: 18px

.home-steps
  margin: 8px 0 0
  padding-left: 1.2em
  color: $color_text
  font-size: 0.9rem
  line-height: 1.55

.admin
  display: inline-block
  margin: 22px auto 0
  color: $color_dark
  text-decoration: underline
  text-underline-offset: 3px
  font-weight: $font_weight_semibold
  padding: 8px 18px
  border-radius: 999px
  background: rgba($color_primary, 0.1)

.signout
  margin: 28px auto 0
  width: fit-content
  color: $color_danger
  font-weight: $font_weight_semibold
  padding: 8px 18px
  border-radius: 999px
  background: $color_danger_soft
  cursor: pointer
  transition: background-color 0.16s ease
  &:hover
    background: $color_danger_soft

@media screen and (min-width: $layout_desktop)
  .page
    min-height: 100%
    padding-bottom: 36px
</style>