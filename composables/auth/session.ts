import useAuth from '@/composables/auth'
import { useRecordsStore } from '@/store/records'
import { useUserDataStore } from '@/store/userData'
import { useNotificationsStore } from '@/store/notifications'

export default function useClearSession() {
  const { clearToken } = useAuth()

  return async (): Promise<boolean> => {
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
}
