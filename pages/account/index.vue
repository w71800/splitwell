<template lang="pug">
.page
  .profile
    .img__wrapper
      img(:src="avatar ?? '/avatars/default.png'")
    p.greeting 您好
    h1 {{ displayName }}
    p.email {{ email }}
    NuxtLink.admin(v-if="role === 'admin'" to="/admin") 後台
    .signout(@click="handleSignout") 登出
</template>

<script setup lang="ts">
import useAuth from '@/composables/auth'
import { useRouter } from 'vue-router'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { useNotificationsStore } from '@/store/notifications'

const router = useRouter()
const { clearToken } = useAuth()
const isLoading = inject('isLoading') as Ref<boolean>

const { id, displayName, email, avatar, role } = storeToRefs(useUserDataStore())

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
  margin-top: 4px
  font-size: 1.7rem
  font-weight: $font_weight_bold
  color: $color_ink

.img__wrapper
  +block_size(112px)
  border-radius: 50%
  overflow: hidden
  margin: 0 auto
  border: 4px solid #fff
  box-shadow: 0 0 0 3px rgba($color_primary, 0.85), 0 12px 28px rgba(28, 48, 38, 0.14)
  & img
    +block_size(100%)
    object-fit: cover

.email
  margin-top: 6px
  color: $color_muted

.admin
  display: inline-block
  margin: 22px auto 0
  color: $color_primary
  font-weight: $font_weight_semibold
  padding: 8px 18px
  border-radius: 999px
  background: rgba($color_primary, 0.1)

.signout
  margin: 28px auto 0
  width: fit-content
  color: $color_secondary
  font-weight: $font_weight_semibold
  padding: 8px 18px
  border-radius: 999px
  background: rgba($color_secondary, 0.08)
  cursor: pointer
  transition: background-color 0.16s ease
  &:hover
    background: rgba($color_secondary, 0.14)

@media screen and (min-width: $layout_desktop)
  .page
    min-height: 100%
    padding-bottom: 36px
</style>