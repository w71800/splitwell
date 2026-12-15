import { inject, nextTick } from 'vue'

let hideTimer: ReturnType<typeof setTimeout> | undefined

function useSideNotification() {
  const isShowing = inject<Ref<boolean>>('isNotificationShowing')
  const isSuccess = inject<Ref<boolean>>('isProcessSuccess')
  const notificationText = inject<Ref<string | null>>('notificationText')

  return (status: 'success' | 'error', message?: string) => {
    clearTimeout(hideTimer)
    isShowing!.value = false
    isSuccess!.value = (status === 'success')
    if (notificationText) notificationText.value = message ?? null

    nextTick(() => {
      isShowing!.value = true
      hideTimer = setTimeout(() => {
        isShowing!.value = false
      }, 2500)
    })
  }
}

export { 
  useSideNotification
}


