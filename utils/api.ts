import type { AdminGroupOption, AdminLedgerPage, AdminLedgerQuery, AdminUser, AppNotification, FriendRequestView, Group, Record, User, UserSearchHit } from '@/types/types'
import { normalizeRecordInputMoney, normalizeRecordMoney } from '@/utils/money'
import useAuth from '@/composables/auth'
import { finishDialog, loginHint, showNotice } from '@/utils/feedback'
import { rememberReturnPath } from '@/utils/notificationNav'

let expiring: Promise<void> | undefined

async function expireSession() {
  const router = useRouter()
  const route = router.currentRoute.value
  const { clearToken } = useAuth()
  rememberReturnPath(route.fullPath)
  finishDialog()
  await clearToken().catch(() => {})
  await router.replace('/auth')
  if (router.currentRoute.value.path !== '/auth') return
  loginHint.value = false
  void showNotice({
    title: '登入已過期', message: '請重新登入，繼續查看你的分帳紀錄。',
    action: '重新登入', tone: 'normal', icon: 'info'
  })
}

interface LoginData {
  identifier: string
  password: string
}

interface SignupData {
  displayName: string
  email: string
  password: string
}

type RecordResponse = Omit<Record, 'fullDate'> & { fullDate: string, createdAt?: number }

const toDateRecord = (record: RecordResponse): Record => normalizeRecordMoney({
  ...record,
  fullDate: new Date(record.fullDate),
  createdAt: record.createdAt
})

const toRecordInput = (record: Omit<Record, 'id'>) => normalizeRecordInputMoney({
  title: record.title,
  value: Number(record.value),
  currency: record.currency || 'TWD',
  fullDate: new Date(record.fullDate).toISOString(),
  splitor: record.splitor,
  isSettlement: record.isSettlement ?? false,
  groupId: record.group?.id ?? null,
  participants: record.participants.map(participant => ({
    userId: participant.id,
    tags: participant.tags ?? []
  })),
  payers: [{
    userId: record.payers.id,
    paid: record.payers.paid
  }],
  divisions: record.divisions.map(division => ({
    userId: division.id,
    value: division.value
  }))
})

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  if (response.status === 204) return undefined as T

  const body = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401) {
      // 清除登入狀態也會取消推播訂閱，避免該請求的 401 等待自身。
      if (path !== '/api/push/unsubscribe' && useRouter().currentRoute.value.path !== '/auth') {
        expiring ??= expireSession().finally(() => { expiring = undefined })
        await expiring
      }
      throw new Error('登入權限已過期，請重新登入！')
    }
    throw new Error(body?.statusMessage || body?.message || '請求失敗')
  }
  return body as T
}

const fetchRecords = async () => {
  const records = await request<RecordResponse[]>('/api/records')
  return records.map(toDateRecord)
}

const fetchUserData = () => request<User>('/api/me')

const updateProfile = (input: { displayName?: string, avatar?: string }) => {
  return request<User>('/api/me', {
    method: 'PATCH',
    body: JSON.stringify(input)
  })
}

const changePassword = (input: { currentPassword: string, newPassword: string }) => {
  return request<{ ok: true }>('/api/me/password', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const updateGroup = (id: string, input: {
  name?: string
  avatar?: string
  cover?: string
  coverX?: number
  coverY?: number
}) => {
  return request<Group>(`/api/groups/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input)
  })
}

const updateGroupAvatar = (id: string, avatar: string) => {
  return updateGroup(id, { avatar })
}

const addGroupMembers = (id: string, memberIds: string[]) => {
  return request<Group>(`/api/groups/${id}/members`, {
    method: 'POST',
    body: JSON.stringify({ memberIds })
  })
}

const postGroup = (input: { name: string, memberIds: string[] }) => {
  return request<Group>('/api/groups', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const postRecord = async (record: Omit<Record, 'id'>): Promise<{ id: string, createdAt: number }> => {
  return request<{ id: string, createdAt: number }>('/api/records', {
    method: 'POST',
    body: JSON.stringify(toRecordInput(record))
  })
}

const deleteRecord = async (id: string) => {
  await request(`/api/records/${id}`, { method: 'DELETE' })
}

const updateRecord = async (record: Record): Promise<string> => {
  const response = await request<{ id: string }>(`/api/records/${record.id}`, {
    method: 'PUT',
    body: JSON.stringify(toRecordInput(record))
  })
  return response.id
}

const login = async (data: LoginData) => {
  const response = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: data.identifier,
      password: data.password
    })
  })
  refreshCookie('auth')
  return response
}

const searchUsers = (query: string) => {
  return request<UserSearchHit[]>(`/api/users/search?q=${encodeURIComponent(query)}`)
}

const fetchFriendRequests = () => {
  return request<{ incoming: FriendRequestView[], outgoing: FriendRequestView[] }>('/api/friends/requests')
}

const postFriendRequest = (userId: string) => {
  return request<{ id: string, status: 'pending' | 'accepted' }>('/api/friends/requests', {
    method: 'POST',
    body: JSON.stringify({ userId })
  })
}

const acceptFriendRequest = (id: string) => {
  return request(`/api/friends/requests/${id}/accept`, { method: 'POST' })
}

const rejectFriendRequest = (id: string) => {
  return request(`/api/friends/requests/${id}/reject`, { method: 'POST' })
}

const fetchNotifications = () => {
  return request<{ items: AppNotification[], unreadCount: number }>('/api/notifications')
}

const markNotificationsRead = (input: { id?: string, all?: boolean }) => {
  return request('/api/notifications/read', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const deleteNotification = (id: string) => {
  return request('/api/notifications/delete', {
    method: 'POST',
    body: JSON.stringify({ id })
  })
}

const clearNotifications = () => {
  return request('/api/notifications/clear', {
    method: 'POST',
    body: JSON.stringify({})
  })
}

const fetchVapidPublicKey = () => request<{ publicKey: string }>('/api/push/vapid-public-key')

const subscribePush = (input: { endpoint: string, keys: { p256dh: string, auth: string } }) => {
  return request('/api/push/subscribe', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const unsubscribePush = (endpoint: string) => {
  return request('/api/push/unsubscribe', {
    method: 'POST',
    body: JSON.stringify({ endpoint })
  })
}

const fetchDismissedPrompts = () => request<{ ids: string[] }>('/api/prompts/dismissed')

const dismissPrompt = (promptId: string) => {
  return request('/api/prompts/dismiss', {
    method: 'POST',
    body: JSON.stringify({ promptId })
  })
}

const fetchAdminUsers = () => request<AdminUser[]>('/api/admin/users')

const fetchAdminGroups = () => request<AdminGroupOption[]>('/api/admin/groups')

const fetchAdminRecords = (query: AdminLedgerQuery = {}) => {
  const params = new URLSearchParams()
  if (query.userId) params.set('userId', query.userId)
  if (query.groupId) params.set('groupId', query.groupId)
  if (query.type && query.type !== 'all') params.set('type', String(query.type))
  if (query.q) params.set('q', query.q)
  if (query.from) params.set('from', query.from)
  if (query.to) params.set('to', query.to)
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('pageSize', String(query.pageSize))
  const suffix = params.toString()
  return request<AdminLedgerPage>(`/api/admin/records${suffix ? `?${suffix}` : ''}`)
}

const updateAdminUser = (id: string, input: { email: string, displayName: string }) => {
  return request<AdminUser>(`/api/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input)
  })
}

const updateAdminUserRole = (id: string, role: AdminUser['role']) => {
  return request<AdminUser>(`/api/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role })
  })
}

const createAdminResetCode = (id: string) => {
  return request<{ displayName: string, code: string, expiresAt: number }>(`/api/admin/users/${id}/reset-code`, {
    method: 'POST',
    body: JSON.stringify({})
  })
}

const verifyPasswordReset = (input: { email: string, code: string }) => {
  return request<{ ticket: string }>('/api/auth/reset/verify', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const completePasswordReset = (input: { ticket: string, password: string }) => {
  return request<{ ok: true }>('/api/auth/reset/complete', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

const signup = (data: SignupData) => {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      displayName: data.displayName,
      email: data.email,
      password: data.password
    })
  })
}

export {
  fetchRecords,
  fetchUserData,
  updateProfile,
  changePassword,
  updateGroup,
  updateGroupAvatar,
  addGroupMembers,
  postGroup,
  postRecord,
  deleteRecord,
  updateRecord,
  login,
  signup,
  searchUsers,
  fetchFriendRequests,
  postFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  fetchNotifications,
  markNotificationsRead,
  deleteNotification,
  clearNotifications,
  fetchVapidPublicKey,
  subscribePush,
  unsubscribePush,
  fetchDismissedPrompts,
  dismissPrompt,
  fetchAdminUsers,
  fetchAdminGroups,
  fetchAdminRecords,
  updateAdminUser,
  updateAdminUserRole,
  createAdminResetCode,
  verifyPasswordReset,
  completePasswordReset
}
