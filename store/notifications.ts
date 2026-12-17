import { defineStore } from 'pinia'
import type { AppNotification } from '@/types/types'
import { fetchNotifications, markNotificationsRead } from '@/utils/api'

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    items: [] as AppNotification[],
    unreadCount: 0
  }),
  actions: {
    async load() {
      const data = await fetchNotifications()
      this.items = data.items
      this.unreadCount = data.unreadCount
    },
    async markAllRead() {
      await markNotificationsRead({ all: true })
      const now = Date.now()
      this.items = this.items.map(item => ({
        ...item,
        readAt: item.readAt ?? now
      }))
      this.unreadCount = 0
    },
    clear() {
      this.items = []
      this.unreadCount = 0
    }
  }
})
