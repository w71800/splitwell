/**
 * @todo:
 * - 將 payers 改為多人
 */

export interface Group {
  id: string;
  name: string;
  avatar?: string;
  cover?: string;
  coverX?: number;
  coverY?: number;
  members: User[];
}

export type UserRole = 'user' | 'admin'

export interface User {
  id: string;
  displayName: string;
  email?: string;
  avatar: string | null;
  role?: UserRole;
  groups?: Group[];
  friends?: User[];
}

export interface UserSearchHit {
  id: string
  displayName: string
  email: string
  avatar: string | null
  requestStatus: 'none' | 'outgoing' | 'incoming'
  requestId: string | null
}

export interface FriendRequestView {
  id: string
  createdAt: number
  userId: string
  displayName: string
  avatar: string | null
}

export interface AppNotification {
  id: string
  type: 'record' | 'friend_request' | 'friend_accepted'
  title: string
  body: string
  recordId: string | null
  friendRequestId: string | null
  readAt: number | null
  createdAt: number
}

export interface AdminUser {
  id: string
  email: string
  displayName: string
  role: UserRole
  createdAt: number
}

export interface AdminGroupOption {
  id: string
  name: string
}

export type AdminRecordTypeFilter = 'all' | 'record' | 'settlement'

export interface AdminRecordPayer {
  id: string
  displayName: string
  paid: number
}

export interface AdminRecordDivision {
  userId: string
  displayName: string
  value: number
}

export interface AdminRecordParticipantShare {
  userId: string
  displayName: string
  paid: number
  shouldPay: number
  net: number
  divisionValue: number | null
  tags: string[]
}

export interface AdminLedgerRecord {
  id: string
  title: string
  note: string | null
  value: number
  currency: string
  splitor: Record['splitor']
  fullDate: string
  createdAt: number
  isSettlement: boolean
  group: AdminGroupOption | null
  payer: AdminRecordPayer | null
  payers: AdminRecordPayer[]
  participantCount: number
  participants: AdminRecordParticipantShare[]
  divisions: AdminRecordDivision[]
}

export interface AdminLedgerQuery {
  userId?: string
  groupId?: string
  type?: AdminRecordTypeFilter | string
  q?: string
  from?: string
  to?: string
  page?: number | string
  pageSize?: number | string
}

export interface AdminLedgerPage {
  items: AdminLedgerRecord[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface Participant extends User {
  tags?: string[];
}

export interface Division extends Pick<User, 'id' | 'displayName' | 'avatar'> {
  value: number;
}

export interface DivisionDraft extends Pick<User, 'id' | 'displayName' | 'avatar'> {
  // 定值／百分比分擔編輯中尚未輸入時用空字串，計算與存檔時視為 0
  value: number | '';
}

export interface Payer extends User {
  paid: number;
}

export interface Record {
  id: string;
  title: string;
  value: number | null;
  currency: string;
  fullDate: Date;
  createdAt?: number;
  participants: Participant[];
  divisions: Division[];
  payers: Payer; // NOTE: 資料庫可存多位付款人，畫面目前只用第一位。
  splitor: 'equal' | 'fixed' | 'percentage' | 'ratio';
  group: Group | null;
  isSettlement?: boolean;
}

export type CurrencyCode = 'TWD' | 'JPY' | 'USD'

export interface CurrencyBalance {
  currency: CurrencyCode
  value: number
}

export interface Debt {
  id: string;
  displayName: string;
  shouldPay: number;
  debt: number;
  avatar: string | null;
  currency: CurrencyCode;
  creditor: {
    id: string;
    displayName: string;
    paid: number;
  };
}

export interface SummaryItem {
  id: string
  displayName: string
  status: '應收' | '應付' | '無欠款'
  value: number
  currency: CurrencyCode
  balances: CurrencyBalance[]
}

export interface Summary {
  partial: SummaryItem[]
  total: SummaryItem[]
}

export interface Settlement {
  creator: Pick<User, 'id' | 'displayName'>
  debtor: Pick<User, 'id' | 'displayName'>
  creditor: Pick<User, 'id' | 'displayName'>
  value: number
  currency: 'TWD' | 'JPY' | 'USD'
}