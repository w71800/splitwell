<template lang="pug">
.page
  SeasonSnow(ledger)
  .settings
    .profile
      .avatar
        .img__wrapper
          img(:src="avatar ?? '/avatars/default.png'" alt="")
        img.avatar-hat(v-if="christmas" src="/brand/christmas/hat.svg" alt="" draggable="false")
        button.icon-button.avatar-edit(type="button" aria-label="更換頭貼" @click="pickAvatar")
          UiIcon(name="camera")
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
              UiIcon(:name="editingName ? 'check' : 'edit'")
            button.icon-button(
              v-if="editingName"
              type="button"
              aria-label="取消"
              :disabled="savingName"
              @click="cancelName"
            )
              UiIcon(name="close")
      .email-line
        p.email {{ email }}
        button.icon-button.copy(
          type="button"
          :class="{ copied: emailCopied }"
          :aria-label="emailCopied ? '已複製信箱' : '複製信箱'"
          @click="copyEmail"
        )
          UiIcon(:name="emailCopied ? 'check' : 'copy'")
        span.sr-only(aria-live="polite") {{ emailCopied ? '已複製信箱' : '' }}
      p.form-error(v-if="nameError") {{ nameError }}
      p.form-error(v-if="avatarError && !cropFile") {{ avatarError }}
      p.form-error(v-if="copyError") {{ copyError }}
    SettingsGroup
      SettingsRow(icon="share" label="邀請朋友" @click="inviteFriends")
    SettingsGroup
      SettingsRow(to="/settings/appearance" icon="palette" label="外觀設定")
      SettingsRow(to="/settings/push" icon="bell" label="系統通知")
      SettingsRow(to="/settings/password" icon="lock" label="更改密碼")
    SettingsGroup
      SettingsRow(to="/settings/about" icon="info" label="關於")
    .footer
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
  SeasonSnowman
</template>

<script setup lang="ts">
import SeasonSnow from '@/components/SeasonSnow.vue'
import SeasonSnowman from '@/components/SeasonSnowman.vue'
import { christmas } from '@/composables/season'
import { askUser, showNotice } from '@/utils/feedback'
import { useRouter } from 'vue-router'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { updateProfile } from '@/utils/api'
import AvatarCropper from '@/components/AvatarCropper.vue'
import useClearSession from '@/composables/auth/session'
import useInviteShare from '@/composables/invite'
import useLoading from '@/composables/loading'
import { copyText } from '@/utils/clipboard'

const router = useRouter()
const clearSession = useClearSession()
const inviteFriends = useInviteShare()
const withLoading = useLoading()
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
const emailCopied = ref(false)
const copyError = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const copyEmail = async () => {
  copyError.value = ''
  try {
    await copyText(email.value)
    emailCopied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      emailCopied.value = false
    }, 2000)
  } catch (error) {
    copyError.value = error instanceof Error ? error.message : '無法複製信箱'
  }
}

onBeforeUnmount(() => clearTimeout(copiedTimer))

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

const handleSignout = async () => {
  if (!await askUser({
    title: '要登出分得好嗎？', message: '下次使用時需要重新登入。',
    icon: 'lock', tone: 'normal', action: '登出'
  })) return
  try {
    await withLoading(async () => {
      if (!await clearSession()) throw new Error('登出失敗')
      await router.push('/auth')
    })
  } catch (error) {
    await showNotice({
      title: '登出失敗', message: '請檢查網路連線，稍後再試。',
      icon: 'info', tone: 'danger', action: '我知道了'
    })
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

.settings
  display: flex
  flex-direction: column
  gap: 16px
  width: min(100%, 420px)

.profile
  padding: 36px 28px 28px
  text-align: center
  border: 1px solid $color_line
  border-radius: 24px
  background: linear-gradient(180deg, primary-alpha(0.1), #fff 42%)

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

.avatar-hat
  position: absolute
  width: 70%
  left: 45%
  top: -36%
  transform-origin: 36% 85%
  transform: rotate(24deg)
  pointer-events: none

.img__wrapper
  +block_size(112px)
  border-radius: 50%
  overflow: hidden
  border: 4px solid #fff
  background: transparent
  box-shadow: 0 0 0 3px primary-alpha(0.85), 0 12px 28px rgba(40, 61, 54, 0.14)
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
  background: $color_surface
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

.email-line
  display: flex
  justify-content: center
  align-items: center
  gap: 4px
  margin-top: 6px

.email
  min-width: 0
  overflow-wrap: anywhere
  color: $color_muted

.copy
  position: relative
  border: none
  background: transparent
  box-shadow: none
  // 圖示 32px，點擊範圍撐到 44px
  &::after
    content: ''
    position: absolute
    inset: -6px
  &.copied
    color: $color_dark

.sr-only
  position: absolute
  width: 1px
  height: 1px
  overflow: hidden
  clip: rect(0 0 0 0)
  white-space: nowrap

.footer
  display: flex
  flex-direction: column
  align-items: center
  gap: 12px
  margin-top: 8px

.admin
  color: $color_dark
  text-decoration: underline
  text-underline-offset: 3px
  font-weight: $font_weight_semibold
  padding: 8px 18px
  border-radius: 999px
  background: primary-alpha(0.1)

.signout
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
