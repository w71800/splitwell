<template lang="pug">
.page
  form.panel(@submit.prevent="savePassword")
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
    p.hint 更新後會登出，請用新密碼重新登入。
    p.form-error(v-if="passwordError") {{ passwordError }}
    button.password-submit(type="submit" :disabled="savingPassword") 更新密碼
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { changePassword } from '@/utils/api'
import useClearSession from '@/composables/auth/session'

const router = useRouter()
const clearSession = useClearSession()
const passwordError = ref('')
const savingPassword = ref(false)
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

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
    await clearSession()
    router.push('/auth')
  } catch (error) {
    passwordError.value = error instanceof Error ? error.message : '無法更新密碼'
  } finally {
    savingPassword.value = false
  }
}
</script>

<style scoped lang="sass">
.page
  width: min(100%, 420px)
  margin: 0 auto
  padding: 16px 0 108px

.panel
  display: flex
  flex-direction: column
  gap: 10px
  padding: 18px 20px
  border: 1px solid $color_line
  border-radius: 20px
  background: #fff

.password-field
  width: 100%
  padding: 10px 12px
  border: 1px solid $color_line
  border-radius: 12px
  background: #fff
  color: $color_ink
  font-size: 16px

.hint
  color: $color_muted
  font-size: 0.85rem

.form-error
  padding: 8px 12px
  font-size: 0.85rem
  +status_error

.password-submit
  align-self: center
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

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 36px
</style>
