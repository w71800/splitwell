<template lang="pug">
#auth
  .logo(aria-label="分得好")
    BrandMark.festive-logo(v-if="christmas" mode="static")
    img(v-else src="/brand/mark-on-light.svg?v=a3-2" alt="分得好")
    p.tagline {{ brandTagline }}
    p.login-hint(v-if="loginHint && mode === 'login'" role="status") 請先登入以繼續。
  form(@submit.prevent="handleSubmit")
    template(v-if="mode === 'login' || mode === 'signup'")
      .wrapper
        input(
          v-model="formData.email" 
          type="email" 
          placeholder="電子信箱" 
          autocomplete="off"
        )
      .wrapper
        input(
          v-model="formData.password" 
          :type="isPasswordVisible ? 'text' : 'password'" 
          placeholder="密碼" 
          autocomplete="off"
        )
        .toggle(
          v-show="formData.password.trim() !== ''" 
          @click="isPasswordVisible = !isPasswordVisible"
        )
          img(:src="isPasswordVisible ? '/auth/eye_closed.png' : '/auth/eye.png'")
      template(v-if="mode === 'signup'")
        .wrapper
          input(
            v-model="formData.displayName" 
            type="text" 
            placeholder="名字"
          )
    template(v-else-if="mode === 'reset'")
      .wrapper
        input(
          v-model="resetData.email"
          type="email"
          placeholder="電子信箱"
          autocomplete="off"
        )
      .wrapper
        input(
          v-model="resetData.code"
          type="text"
          placeholder="重設碼"
          autocomplete="off"
        )
    template(v-else)
      p.hint 請設定新密碼
      .wrapper
        input(
          v-model="resetData.password"
          :type="isPasswordVisible ? 'text' : 'password'"
          placeholder="新密碼"
          autocomplete="off"
        )
        .toggle(
          v-show="resetData.password.trim() !== ''"
          @click="isPasswordVisible = !isPasswordVisible"
        )
          img(:src="isPasswordVisible ? '/auth/eye_closed.png' : '/auth/eye.png'")
      .wrapper
        input(
          v-model="resetData.confirmPassword"
          :type="isPasswordVisible ? 'text' : 'password'"
          placeholder="再輸入一次新密碼"
          autocomplete="off"
        )
    button(type="submit" :disabled="status === Status.PENDING")
      .icon(v-if="status === Status.PENDING")
        img(src="/auth/loading.png")
      .text(v-else) {{ buttonText }}
  .switch(@click="handleSwitch") {{ switchText }}
  .forgot(
    v-if="mode === 'login'"
    @click="openReset"
  ) 忘記密碼了嗎？
  .result(
    v-if="resultMsg" 
    :class="status"
  ) {{ resultMsg }}
</template>

<script setup lang="ts">
import { christmas } from '@/composables/season'
import { loginHint } from '@/utils/feedback'
import { completePasswordReset, login, signup, verifyPasswordReset } from '@/utils/api'
import { brandTagline } from '@/utils/brand'
import { normalizeResetCode } from '@/utils/resetCode'
import { useVuelidate } from '@vuelidate/core'
import { required, email as isEmail, minLength } from '@vuelidate/validators' // 驗證器
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const initApp = inject('initApp') as (then?: () => unknown) => Promise<void>
enum Status {
  IDLE = "idle",
  PENDING = "pending",
  SUCCESS = "success",
  ERROR = "error",
}

type AuthMode = 'login' | 'signup' | 'reset' | 'password'

const mode = ref<AuthMode>(route.query.mode === 'signup' ? 'signup' : 'login')
const formData = reactive({
  email: '',
  password: '',
  displayName: '',
})
const resetData = reactive({
  email: '',
  code: '',
  password: '',
  confirmPassword: '',
  ticket: ''
})
const isPasswordVisible = ref(false)
const status = ref<Status>(Status.IDLE)
const resultMsg = ref<string>('')

const buttonText = computed(() => {
  if (mode.value === 'signup') return '註冊'
  if (mode.value === 'reset') return '驗證'
  if (mode.value === 'password') return '更新密碼'
  return '登入'
})
const switchText = computed(() => {
  if (mode.value === 'signup') return '我要登入'
  if (mode.value === 'login') return '我要註冊'
  return '回到登入'
})

const rules = computed(() => {
  if (mode.value === 'reset') {
    return {
      email: { required, isEmail },
      code: { required, minLength: minLength(8) }
    }
  }
  if (mode.value === 'password') {
    return {
      password: { required, minLength: minLength(4) },
      confirmPassword: { required, minLength: minLength(4) }
    }
  }
  const account = {
    email: { required, isEmail },
    password: { required, minLength: minLength(4) }
  }
  if (mode.value !== 'signup') return account
  return {
    ...account,
    displayName: { required, minLength: minLength(1) }
  }
})
const formState = computed(() => {
  if (mode.value === 'reset') return resetData
  if (mode.value === 'password') return resetData
  return formData
})
const setStatus = (statusStr: Status) => {
  status.value = statusStr
}

const setResult = (result: string = '') => {
  resultMsg.value = result
}

const resetAuthForm = () => {
  mode.value = 'login'
  isPasswordVisible.value = false
  Object.assign(resetData, {
    email: '',
    code: '',
    password: '',
    confirmPassword: '',
    ticket: ''
  })
}

const openReset = () => {
  resetAuthForm()
  mode.value = 'reset'
  resetData.email = formData.email
  setStatus(Status.IDLE)
  setResult('')
}

const handleSwitch = () => {
  if (mode.value === 'login') {
    mode.value = 'signup'
    return
  }
  resetAuthForm()
}

const handleSignup = async () => {
  try {
    await signup(formData)
    setStatus(Status.SUCCESS)
    setResult('註冊成功，請稍等...')
    setTimeout(() => {
      mode.value = 'login'
      Object.assign(formData, {
        email: formData.email,
        password: formData.password,
        displayName: '',
      })
    }, 2000)
  } catch (error: any) {
    throw error
  }
}

const handleLogin = async () => {
  try {
    await login({ identifier: formData.email, password: formData.password })
    const { takeReturnPath } = await import('@/utils/notificationNav')
    const target = takeReturnPath() || '/settings'
    await initApp(() => router.push(target))
  } catch (error: any) {
    throw error
  }
}

const handleVerifyReset = async () => {
  const response = await verifyPasswordReset({
    email: resetData.email,
    code: normalizeResetCode(resetData.code)
  })
  resetData.ticket = response.ticket
  resetData.password = ''
  resetData.confirmPassword = ''
  mode.value = 'password'
  setStatus(Status.SUCCESS)
  setResult('重設碼正確，請設定新密碼')
}

const handleCompleteReset = async () => {
  if (resetData.password !== resetData.confirmPassword) {
    throw new Error('兩次輸入的密碼不一致')
  }
  await completePasswordReset({
    ticket: resetData.ticket,
    password: resetData.password
  })
  formData.email = resetData.email
  formData.password = ''
  resetAuthForm()
  setStatus(Status.SUCCESS)
  setResult('密碼已更新，請用新密碼登入')
}

const handleSubmit = async () => {
  const v$ = useVuelidate(rules.value, formState.value)
  const isValid = await v$.value.$validate()
  try {
    // 表單沒通過驗證
    if (!isValid) {
      setStatus(Status.ERROR)
      const error = v$.value.$errors
      setResult(`輸入有誤，請重新輸入：${error[0].$message}`)
      return
    }

    setStatus(Status.PENDING)
    if (mode.value === 'signup') await handleSignup()
    else if (mode.value === 'reset') await handleVerifyReset()
    else if (mode.value === 'password') await handleCompleteReset()
    else await handleLogin()
  } catch (error: any) {
    setStatus(Status.ERROR)
    setResult(error.message)
  } finally {
    setTimeout(() => {
      setStatus(Status.IDLE)
      setResult('')
    }, 2000)
  }
}
onBeforeUnmount(() => { loginHint.value = false })
</script>

<style scoped lang="sass">
@keyframes loading
  0%
    transform: rotate(0deg)
  100%
    transform: rotate(360deg)

#auth
  padding: 28px 24px 36px
  width: 60%
  max-width: 400px
  min-width: 300px
  min-height: 440px
  height: auto
  display: grid
  grid-template-rows: auto 1fr auto auto auto
  border-radius: 24px
  border: 1px solid $color_line
  box-shadow: 0 24px 60px rgba(40, 61, 54, 0.12)
  background-color: $color_surface
  

.logo
  grid-row: 1 / 2
  width: 100%
  margin: 0 auto 8px
  text-align: center
  .festive-logo
    width: 64px
    height: 64px
    margin: 0 auto 8px
  img
    +block_size(48px)
    display: block
    margin: 0 auto 8px
    object-fit: contain

.login-hint
  margin: 12px 0 0
  padding: 8px 16px
  border-radius: 12px
  background: var(--sw-selected)
  color: var(--sw-body)
  text-align: center

.tagline
  margin: 0
  color: $color_ink
  font-size: 0.95rem
  font-weight: $font_weight_medium


form
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 15px
  grid-row: 2 / 3
  .wrapper
    width: 80%
    &:first-child
      margin-top: auto


form input
  width: 100%
  appearance: none
  border: none
  background-color: transparent
  border-radius: 12px
  font-size: 16px
  padding: 10px 12px
  letter-spacing: 0.04em
  &::placeholder
    color: $color_text
  
  &:placeholder-shown
    border: 1px solid $color_primary

  &:not(:placeholder-shown)
    border: 1px solid $color_dark
    color: $color_ink

  &:focus-visible
    outline: 2px solid $color_dark
    outline-offset: 2px

.hint
  width: 80%
  margin: auto 0 0
  color: $color_ink
  font-size: 0.95rem
  text-align: center

.toggle
  +block_size(20px)
  position: absolute
  right: 5px
  top: 50%
  transform: translateY(-50%)
  cursor: pointer
  img
    +block_size(100%)
    object-fit: contain

form button
  border: none
  font-weight: $font_weight_semibold
  font-size: 16px
  padding: 8px 28px
  border-radius: 999px
  letter-spacing: 0.12em
  margin-top: auto
  cursor: pointer
  transition: background-color 0.16s ease
  +press_primary
  &:disabled
    cursor: default
    opacity: 0.7
  &:focus-visible
    outline: 2px solid $color_dark
    outline-offset: 3px
  .icon, .text
    +block_size(36px, 22.5px)
  .icon
    animation: loading 2s linear infinite
    img
      +block_size(100%)
      object-fit: contain

.switch,
.forgot
  color: $color_dark
  text-decoration: underline
  text-underline-offset: 3px
  font-size: 13px
  text-align: center
  cursor: pointer
  padding: 10px 10px
  width: fit-content
  margin: 0 auto

.switch
  grid-row: 3 / 4
  padding-top: 20px

.forgot
  grid-row: 4 / 5
  padding-top: 0

.result
  position: absolute
  bottom: 8px
  width: 100%
  font-size: 13px
  text-align: center
  &.success
    color: $color_dark
  &.error
    +status_error
    padding: 6px 10px
</style>
