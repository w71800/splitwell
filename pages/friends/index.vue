<template lang="pug">
NotFound(v-if="showLoadError" kind="load-error" @retry="retryLoad")
.friends(v-else :class="{ 'friends--empty': !people.length }")
  SeasonSnow(ledger)
  .friends__panel
    .search(ref="searchRef")
      .search-row
        form.invite(:class="{ open: adding }" @submit.prevent="handleSearch")
          button.add-toggle(
            type="button"
            :class="{ active: adding }"
            aria-label="加入好友"
            @click="toggleAdd"
          )
            UiIcon(name="member-add")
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
        button.share-toggle(type="button" aria-label="邀請朋友" @click="inviteFriends")
          UiIcon(name="share")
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
        .not-found(v-else-if="searched")
          p.hint 找不到這個人
          button.invite-link(type="button" @click="inviteFriends") 邀請他加入分得好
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
          .debt(v-if="person.debtLines.length")
            span.debt__line(
              v-for="(line, index) in person.debtLines"
              :key="`${person.key}-${index}`"
              :class="{ 'is-payable': line.payable, 'is-settled': line.settled }"
            ) {{ line.text }}
        .row(v-else)
          img(:src="person.avatar" alt="")
          strong {{ person.name }}
          span.status 等待同意
  .empty(v-if="!people.length")
    UiIcon(name="members")
    p 目前尚未有好友
  SeasonSnowman
</template>

<script setup lang="ts">
import SeasonSnow from '@/components/SeasonSnow.vue'
import SeasonSnowman from '@/components/SeasonSnowman.vue'
import NotFound from '@/components/NotFound.vue'
import type { FriendRequestView, User, UserSearchHit } from '@/types/types'
import { useUserDataStore } from '@/store/userData'
import { useRecordsStore } from '@/store/records'
import { useNotificationsStore } from '@/store/notifications'
import { storeToRefs } from 'pinia'
import { acceptFriendRequest, fetchFriendRequests, postFriendRequest, rejectFriendRequest, searchUsers } from '@/utils/api'
import { onClickOutside } from '@vueuse/core'
import useInviteShare from '@/composables/invite'
import useAppDataStatus from '@/composables/appData'
import { shouldShowLoadError } from '@/utils/notFound'
import { collectFriendListBalances, friendListDebtLines } from '@/utils/friendListDebt'
import { inject } from 'vue'

const userDataStore = useUserDataStore()
const recordsStore = useRecordsStore()
const notificationsStore = useNotificationsStore()
const { id: userId, friends } = storeToRefs(userDataStore)
const { records } = storeToRefs(recordsStore)
const inviteFriends = useInviteShare()
const dataStatus = useAppDataStatus()
const initApp = inject('initApp') as (then?: () => unknown) => Promise<void>
const showLoadError = computed(() => shouldShowLoadError(dataStatus.value))
const retryLoad = () => initApp().catch((error) => console.error(error))
const debtReady = computed(() => dataStatus.value === 'ready')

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
    href: '',
    debtLines: []
  })),
  ...(friends.value ?? []).map(friend => ({
    key: `friend-${friend.id}`,
    name: friend.displayName,
    avatar: displayAvatar(friend),
    href: `/friends/${friend.id}`,
    debtLines: debtReady.value
      ? friendListDebtLines(collectFriendListBalances(userId.value, records.value, friend.id))
      : []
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

.search-row
  display: flex
  align-items: center
  gap: 8px

.invite
  flex: 1
  min-width: 0
  display: flex
  align-items: center
  gap: 0
  &.open
    gap: 8px

.share-toggle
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
  &:hover:not(:disabled)
    background: primary-alpha(0.06)
    color: $color_dark
  &:active:not(:disabled)
    background: primary-alpha(0.1)
    color: $color_dark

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
  // 全局 :focus-visible 會畫出帶 offset 的外環；.fields 為了展開動畫設了 overflow: hidden，
  // 外環上下會被裁掉，只剩左右弧線疊在原本的膠囊邊框上。改成貼齊膠囊內緣的單層 focus。
  &:focus
    border-color: $color_primary
    box-shadow: none
  &:focus-visible
    outline: 2px solid $color_dark
    outline-offset: -2px
    border-color: $color_dark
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
  &.ghost,
  &.ghost:disabled
    background: transparent
    color: $color_danger
    opacity: 1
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
  background: primary-alpha(0.06)

.debt
  flex-shrink: 1
  min-width: 0
  max-width: 54%
  display: flex
  flex-direction: column
  align-items: flex-end
  gap: 2px
  text-align: right

.debt__line
  max-width: 100%
  color: $color_ink
  font-size: 0.82rem
  font-weight: $font_weight_semibold
  font-variant-numeric: tabular-nums
  line-height: 1.3
  overflow-wrap: anywhere
  &.is-payable
    color: var(--sw-attention)
  &.is-settled
    color: $color_muted
    opacity: 0.55
    font-weight: $font_weight_medium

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

.not-found .hint
  padding-bottom: 4px

.invite-link
  margin: 0 6px 10px
  padding: 6px 8px
  background: transparent
  color: $color_dark
  text-decoration: underline
  text-underline-offset: 3px
  &:hover:not(:disabled),
  &:active:not(:disabled)
    background: primary-alpha(0.06)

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
