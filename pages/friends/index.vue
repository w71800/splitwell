<template lang="pug">
.friends(:class="{ 'friends--empty': !people.length }")
  .friends__panel
    .search(ref="searchRef")
      form.invite(:class="{ open: adding }" @submit.prevent="handleSearch")
        button.add-toggle(
          type="button"
          :class="{ active: adding }"
          aria-label="加入好友"
          @click="toggleAdd"
        )
          svg(viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true")
            circle(cx="9" cy="8" r="3")
            path(d="M3.5 19c.7-3.2 2.8-5 5.5-5s4.8 1.8 5.5 5" stroke-linecap="round")
            path(d="M18 9v6M15 12h6" stroke-linecap="round")
        .fields
          input(
            ref="queryInput"
            v-model="query"
            type="text"
            placeholder="用名字或信箱找人"
            autocomplete="off"
            @focus="suggestOpen = Boolean(feedback || results.length || searched)"
          )
          button(type="submit" :disabled="searching") 搜尋
      .suggest(v-if="adding && suggestOpen && (feedback || results.length || searched)")
        p.feedback(v-if="feedback") {{ feedback }}
        ul.results(v-if="results.length")
          li(v-for="person in results" :key="person.id")
            img(:src="person.avatar || '/avatars/default.png'" alt="")
            .meta
              strong {{ person.displayName }}
              span {{ person.email }}
            button(
              v-if="person.requestStatus === 'none'"
              type="button"
              :disabled="busyId === person.id"
              @click="invite(person)"
            ) 邀請
            button(
              v-else-if="person.requestStatus === 'incoming' && person.requestId"
              type="button"
              :disabled="busyId === person.requestId"
              @click="accept(person.requestId)"
            ) 接受
            span.waiting(v-else) 已送出
        p.hint(v-else-if="searched") 找不到這個人
  .friends__panel(v-if="incoming.length")
    h2 待處理邀請
    ul.requests
      li(v-for="request in incoming" :key="request.id")
        img(:src="request.avatar || '/avatars/default.png'" alt="")
        .meta
          strong {{ request.displayName }}
          span 想加你為好友
        .actions
          button(type="button" :disabled="busyId === request.id" @click="accept(request.id)") 接受
          button.ghost(type="button" :disabled="busyId === request.id" @click="reject(request.id)") 拒絕
  .friends__panel(v-if="people.length")
    ul.requests
      li(v-for="person in people" :key="person.key")
        nuxt-link.row(v-if="person.href" :to="person.href")
          img(:src="person.avatar" alt="")
          strong {{ person.name }}
        .row(v-else)
          img(:src="person.avatar" alt="")
          strong {{ person.name }}
          span.status 等待同意
  .empty(v-if="!people.length")
    svg(viewBox="0 0 64 64" fill="currentColor" aria-hidden="true")
      circle(cx="32" cy="20" r="12")
      path(d="M8 56c3.2-15 11.2-22 24-22s20.8 7 24 22")
    p 目前尚未有好友
</template>

<script setup lang="ts">
import type { FriendRequestView, User, UserSearchHit } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { useNotificationsStore } from '@/store/notifications'
import { storeToRefs } from 'pinia'
import { acceptFriendRequest, fetchFriendRequests, postFriendRequest, rejectFriendRequest, searchUsers } from '@/utils/api'
import { onClickOutside } from '@vueuse/core'

const userDataStore = useUserDataStore()
const notificationsStore = useNotificationsStore()
const { friends } = storeToRefs(userDataStore)

const query = ref('')
const adding = ref(false)
const queryInput = ref<HTMLInputElement | null>(null)
const searchRef = ref<HTMLElement | null>(null)
const suggestOpen = ref(false)
const results = ref<UserSearchHit[]>([])
const incoming = ref<FriendRequestView[]>([])
const outgoing = ref<FriendRequestView[]>([])
const searched = ref(false)
const searching = ref(false)
const busyId = ref('')
const feedback = ref('')

const displayAvatar = (friend: User) => friend.avatar ?? '/avatars/default.png'
const people = computed(() => [
  ...outgoing.value.map(request => ({
    key: `pending-${request.id}`,
    name: request.displayName,
    avatar: request.avatar || '/avatars/default.png',
    href: ''
  })),
  ...(friends.value ?? []).map(friend => ({
    key: `friend-${friend.id}`,
    name: friend.displayName,
    avatar: displayAvatar(friend),
    href: `/friends/${friend.id}`
  }))
])
const messageOf = (error: unknown) => error instanceof Error ? error.message : '請求失敗'

const loadRequests = async () => {
  const data = await fetchFriendRequests()
  incoming.value = data.incoming
  outgoing.value = data.outgoing
}

const refreshSearch = async () => {
  if (!query.value.trim()) return
  results.value = await searchUsers(query.value)
  searched.value = true
}

const toggleAdd = async () => {
  adding.value = !adding.value
  if (!adding.value) {
    suggestOpen.value = false
    return
  }
  await nextTick()
  queryInput.value?.focus()
}

const handleSearch = async () => {
  feedback.value = ''
  suggestOpen.value = true
  if (!query.value.trim()) {
    feedback.value = '請輸入名字或信箱'
    results.value = []
    searched.value = false
    return
  }
  searching.value = true
  try {
    await refreshSearch()
  } catch (error) {
    feedback.value = messageOf(error)
  } finally {
    searching.value = false
  }
}

const invite = async (person: UserSearchHit) => {
  feedback.value = ''
  busyId.value = person.id
  try {
    const result = await postFriendRequest(person.id)
    feedback.value = result.status === 'accepted' ? '對方也邀請了你，已成為好友' : '邀請已送出'
    if (result.status === 'accepted') await userDataStore.loadUserData()
    await Promise.all([loadRequests(), refreshSearch(), notificationsStore.load()])
  } catch (error) {
    feedback.value = messageOf(error)
  } finally {
    busyId.value = ''
  }
}

const accept = async (id: string) => {
  feedback.value = ''
  busyId.value = id
  try {
    await acceptFriendRequest(id)
    await Promise.all([
      userDataStore.loadUserData(),
      loadRequests(),
      refreshSearch(),
      notificationsStore.load()
    ])
  } catch (error) {
    feedback.value = messageOf(error)
  } finally {
    busyId.value = ''
  }
}

const reject = async (id: string) => {
  feedback.value = ''
  busyId.value = id
  try {
    await rejectFriendRequest(id)
    await Promise.all([loadRequests(), refreshSearch()])
  } catch (error) {
    feedback.value = messageOf(error)
  } finally {
    busyId.value = ''
  }
}

onClickOutside(searchRef, () => {
  suggestOpen.value = false
})

onMounted(async () => {
  try {
    await loadRequests()
  } catch (error) {
    feedback.value = messageOf(error)
  }
})
</script>

<style scoped lang="sass">
.friends__panel
  grid-column: 1 / -1
  padding: 16px 2px 4px

h2
  margin-bottom: 8px
  font-size: 0.95rem
  font-weight: $font_weight_bold
  color: $color_ink

.search
  position: relative
  z-index: 4

.suggest
  position: absolute
  top: calc(100% + 8px)
  left: 0
  right: 0
  z-index: 5
  max-height: 320px
  overflow: auto
  background: #fff
  border: 1px solid $color_line
  border-radius: 16px
  box-shadow: $shadow_float

.invite
  display: flex
  align-items: center
  gap: 0
  &.open
    gap: 8px

.add-toggle
  display: flex
  align-items: center
  justify-content: center
  width: 40px
  height: 40px
  padding: 0
  line-height: 0
  border-radius: 50%
  border: 1px solid $color_line
  background: #fff
  color: $color_muted
  box-shadow: 0 1px 2px rgba(40, 61, 54, 0.06)
  svg
    display: block
    width: 20px
    height: 20px
  &.active
    background: $color_primary
    border-color: transparent
    color: #fff
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.18)
    transform: translateY(1px)

.fields
  display: flex
  flex: 1
  gap: 8px
  min-width: 0
  max-width: 0
  opacity: 0
  overflow: hidden
  pointer-events: none
  transform-origin: left center
  transition: max-width 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease

.invite.open .fields
  max-width: 720px
  opacity: 1
  pointer-events: auto

.invite input
  flex: 1
  min-width: 0
  height: 40px
  border: 1px solid $color_line
  border-radius: 999px
  padding: 0 14px
  background: #fff
  &:focus
    border-color: $color_primary
    box-shadow: none

@media (prefers-reduced-motion: reduce)
  .fields
    transition: none

button
  flex-shrink: 0
  border: none
  border-radius: 999px
  padding: 8px 14px
  font-weight: $font_weight_semibold
  cursor: pointer
  +press_primary
  &:disabled
    opacity: 0.6
    cursor: default
  &.ghost
    background: transparent
    color: $color_secondary
    &:hover,
    &:active
      background: transparent

.results,
.requests
  list-style: none
  margin: 0
  padding: 0

.requests
  margin-top: 12px

.results li,
.requests li
  display: flex
  align-items: center
  gap: 10px
  border-bottom: 1px solid $color_line
  img
    flex-shrink: 0
    width: 40px
    height: 40px
    border-radius: 50%
    object-fit: cover

.results li
  padding: 10px 12px

.requests li
  padding: 10px 2px

.results li:last-child,
.requests li:last-child
  border-bottom: none

.requests li > .row
  flex: 1

.row
  display: flex
  align-items: center
  gap: 10px
  width: 100%
  min-width: 0
  strong
    flex: 1
    min-width: 0
    color: $color_ink
    font-weight: $font_weight_semibold
    overflow: hidden
    text-overflow: ellipsis
    white-space: nowrap

a.row:hover
  background: rgba($color_primary, 0.06)

.status
  flex-shrink: 0
  margin-left: auto
  color: $color_muted
  opacity: 0.55
  font-size: 0.85rem
  font-weight: $font_weight_medium

.meta
  flex: 1
  min-width: 0
  display: flex
  flex-direction: column
  gap: 2px
  strong
    color: $color_ink
    font-weight: $font_weight_semibold
  span
    color: $color_muted
    font-size: 0.8rem
    overflow: hidden
    text-overflow: ellipsis
    white-space: nowrap

.actions
  display: flex
  gap: 6px

.waiting
  color: $color_muted
  font-size: 0.85rem
  font-weight: $font_weight_medium

.feedback
  padding: 12px 14px
  color: $color_ink
  font-size: 0.85rem

.hint
  padding: 14px
  color: $color_muted
  font-size: 0.9rem

.friends--empty
  display: flex
  flex-direction: column
  min-height: calc(100vh - 220px)

.empty
  flex: 1
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 12px
  text-align: center
  color: $color_muted
  svg
    width: 64px
    height: 64px
    display: block
  p
    color: $color_muted
    font-size: 0.95rem
    font-weight: $font_weight_medium

@media screen and (min-width: $layout_desktop)
  .friends--empty
    min-height: 100%
</style>
