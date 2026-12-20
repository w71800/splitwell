import { defineStore } from 'pinia'
import type { AppNotification } from '@/types/types'
import { clearNotifications, deleteNotification, fetchNotifications, markNotificationsRead } from '@/utils/api'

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
    async remove(id: string) {
      await deleteNotification(id)
      const removed = this.items.find(item => item.id === id)
      this.items = this.items.filter(item => item.id !== id)
      if (removed && removed.readAt == null) {
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
    },
    async clearAll() {
      await clearNotifications()
      this.items = []
      this.unreadCount = 0
    },
    clear() {
      this.items = []
      this.unreadCount = 0
    }
  }
})
