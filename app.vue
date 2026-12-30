<!-- 
  @todo: 
  - 首頁顯示最新動態之類的東西，沒登入的話（例如沒有 token），顯示登入頁面。且不顯示 topbar 和 navbar
  - 實作紀錄增加功能
  - 一些還款、欠款、應支付、可回收等狀態的顯示優化。目前的版本看到會有點不直觀。例如說群組或朋友頁面中。小華：應支付 152 元。這樣應該是指我欠小華 152 元。但字面上看起來是小華要給我 152 元。
  
-->

<template lang="pug">
#app(v-if="ready" :inert="isLoading")
  NuxtLayout
    NuxtPage
  Toast
  FeatureGuide
  SettlementEditor(v-if="isSettlementEditorShow")
Loading(:active="isLoading")
FeedbackDialog
SeasonConfetti(v-if="christmas")
</template>

<script setup lang="ts">
import { provide, ref, onErrorCaptured, watch } from 'vue'
import type { Record } from '@/types/types'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { useEditorStore } from '@/store/editor'
import { useSettlementsStore } from '@/store/settlements'
import { useNotificationsStore } from '@/store/notifications'
import useAuth from '@/composables/auth'
import FeatureGuide from '@/components/FeatureGuide.vue'
import { toastKey, type ToastMessage } from '@/utils/composable'
import { activeDialog, finishDialog } from '@/utils/feedback'
import { runWithLoading } from '@/composables/loading'
import { appDataStatusKey } from '@/composables/appData'
import { christmas, useSeasonSettings } from '@/composables/season'
import type { AppDataStatus } from '@/utils/notFound'

useSeasonSettings()

// 瀏覽器返回時先取消視窗，避免在其他頁面執行先前的操作。
const removeDialogGuard = useRouter().beforeEach(() => {
  if (!activeDialog.value) return
  finishDialog()
  return false
})
const { isAuthenticated } = useAuth()
const recordsStore = useRecordsStore()
const editorStore = useEditorStore()
const userDataStore = useUserDataStore()
const settlementsStore = useSettlementsStore()
const notificationsStore = useNotificationsStore()

const { isShow: isSettlementEditorShow } = storeToRefs(settlementsStore)

provide(toastKey, ref<ToastMessage | null>(null))
const isLoading = ref(true)
const ready = ref(false)
const dataStatus = ref<AppDataStatus>('idle')
watch(isLoading, loading => {
  if (!loading) ready.value = true
}, { once: true })

provide('isLoading', isLoading)
provide(appDataStatusKey, dataStatus)

const handleAddNewRecord = (): void => {
  console.log('handleAddNewRecord')
  editorStore.openEditor()
}

const handleEditRecord = (record: Record): void => {
  editorStore.openEditor(record)
}

// then 在載入畫面關掉前執行，例如登入後先換頁，避免閃回原本的頁面
const initApp = (then?: () => unknown) => runWithLoading(isLoading, async () => {
  dataStatus.value = 'loading'
  try {
    await userDataStore.loadUserData()
    await recordsStore.loadRecords()
    await editorStore.initializeEditor()
    await notificationsStore.load().catch((error) => console.error(error))
    dataStatus.value = 'ready'
    await then?.()
  } catch (error) {
    dataStatus.value = 'error'
    throw error
  }
})

provide('handleAddNewRecord', handleAddNewRecord)
provide('handleEditRecord', handleEditRecord)
provide('initApp', initApp)

const refreshNotifications = () => {
  if (document.visibilityState !== 'visible' || !isAuthenticated.value) return
  notificationsStore.load().catch((error) => console.error(error))
}

onMounted(async () => {
  document.addEventListener('visibilitychange', refreshNotifications)
  // 未登入時 middleware 已經把人留在 /auth，不用載入資料；登入後由 Auth.vue 呼叫 initApp
  if (!isAuthenticated.value) {
    isLoading.value = false
    return
  }
  await initApp().catch((error) => console.error(error))
})

onBeforeUnmount(() => {
  removeDialogGuard()
  document.removeEventListener('visibilitychange', refreshNotifications)
})

onErrorCaptured((error) => {
  console.log("元件渲染發生錯誤了！");
})
</script>
