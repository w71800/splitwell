<!-- 
  @todo: 
  - 首頁顯示最新動態之類的東西，沒登入的話（例如沒有 token），顯示登入頁面。且不顯示 topbar 和 navbar
  - 實作紀錄增加功能
  - 一些還款、欠款、應支付、可回收等狀態的顯示優化。目前的版本看到會有點不直觀。例如說群組或朋友頁面中。小華：應支付 152 元。這樣應該是指我欠小華 152 元。但字面上看起來是小華要給我 152 元。
  
-->

<template lang="pug">
#app(v-if="isLoading")
  Loading
#app(v-else)
  NuxtLayout
    NuxtPage
  SideNotification
  FeatureGuide
  SettlementEditor(v-if="isSettlementEditorShow")
</template>

<script setup lang="ts">
import { provide, ref, onErrorCaptured, reactive } from 'vue'
import type { Record } from '@/types/types'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { useEditorStore } from '@/store/editor'
import { useSettlementsStore } from '@/store/settlements'
import { useNotificationsStore } from '@/store/notifications'
import { useRouter } from 'vue-router'
import useAuth from '@/composables/auth'
import FeatureGuide from '@/components/FeatureGuide.vue'
import { rememberReturnPath } from '@/utils/notificationNav'


const { isAuthenticated, restoreSession } = useAuth()
const router = useRouter()
const recordsStore = useRecordsStore()
const editorStore = useEditorStore()
const userDataStore = useUserDataStore()
const settlementsStore = useSettlementsStore()
const notificationsStore = useNotificationsStore()

const { isShow: isSettlementEditorShow } = storeToRefs(settlementsStore)

const isNotificationShowing = ref(false)
const isProcessSuccess = ref(true)
const notificationText = ref<string | null>(null)
const isLoading = ref(true)

provide('isNotificationShowing', isNotificationShowing)
provide('isProcessSuccess', isProcessSuccess)
provide('notificationText', notificationText)
provide('isLoading', isLoading)

const handleAddNewRecord = (): void => {
  console.log('handleAddNewRecord')
  editorStore.openEditor()
}

const handleEditRecord = (record: Record): void => {
  editorStore.openEditor(record)
}

const initApp = async () => {
  isLoading.value = true
  try {
    await userDataStore.loadUserData()
    await recordsStore.loadRecords()
    await editorStore.initializeEditor()
    await notificationsStore.load().catch((error) => console.error(error))
  } catch (error) {
    console.error(error);
    throw error
  } finally {
    setTimeout(() => {
      isLoading.value = false
    }, 2000)
  }
}

provide('handleAddNewRecord', handleAddNewRecord)
provide('handleEditRecord', handleEditRecord)
provide('initApp', initApp)

const refreshNotifications = () => {
  if (document.visibilityState !== 'visible' || !isAuthenticated.value) return
  notificationsStore.load().catch((error) => console.error(error))
}

onMounted(async () => {
  await initApp()
  document.addEventListener('visibilitychange', refreshNotifications)
  if (router.currentRoute.value.path !== '/auth' && !await restoreSession()) {
    rememberReturnPath(router.currentRoute.value.fullPath)
    alert('請先登入！')
    router.push('/auth')
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', refreshNotifications)
})

onErrorCaptured((error) => {
  console.log("元件渲染發生錯誤了！");
})

router.beforeEach(async (to, from, next) => {
  // 如果已經在 auth 頁面，直接放行
  if (to.path === '/auth') {
    next()
    return
  }

  // 如果未驗證且不是要去 auth 頁面，先用 session 確認能否恢復登入
  if (!isAuthenticated.value && !await restoreSession()) {
    rememberReturnPath(to.fullPath)
    alert('請先登入！')
    next('/auth')
    return
  }

  // 其他情況直接放行
  next()
})
</script>
