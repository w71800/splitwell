import { defineStore } from 'pinia'
import type { Group, User } from '@/types/types'
import { fakeUser } from '@/data'
import { fetchUserData } from '@/utils/api'

export const useUserDataStore = defineStore('userData', {
  state: (): User => fakeUser, // userData 的各項屬性，變為整個 state 的分項
  getters: {
    getFriendById: (state: User) => (id: string) => state.friends?.find(friend => friend.id === id) || null,
    getGroupById: (state: User) => (id: string) => state.groups?.find(group => group.id === id) || null
  },
  actions: {
    async loadUserData() {
      try {
        this.$state = await fetchUserData()
      } catch (error) {
        throw error
      }
    },
    clearUserData() {
      this.$reset()
    },
    addGroup(group: Group) {
      if (!this.groups) this.groups = []
      this.groups.unshift(group)
    }
  }
})
