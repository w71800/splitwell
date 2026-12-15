/**
 * @todo:
 * - 將 payers 改為多人
 */

export interface Group {
  id: string;
  name: string;
  avatar?: string;
  members: User[];
}

export interface User {
  id: string;
  displayName: string;
  email?: string;
  avatar: string | null;
  groups?: Group[];
  friends?: User[];
}

export interface Participant extends User {
  tags?: string[];
}

export interface Division extends Pick<User, 'id' | 'displayName' | 'avatar'> {
  value: number;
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
  participants: Participant[];
  divisions: Division[];
  payers: Payer; // NOTE: 資料庫可存多位付款人，畫面目前只用第一位。
  splitor: 'equal' | 'fixed' | 'percentage' | 'ratio';
  group: Group | null;
  isSettlement?: boolean;
}

export interface Debt {
  id: string;
  displayName: string;
  shouldPay: number;
  debt: number;
  avatar: string | null;
  creditor: {
    id: string;
    displayName: string;
    paid: number;
  };
}

export interface Summary {
  partial: {
    id: string
    displayName: string
    status: DebtStatus
    value: number
  }[]
  total: {
    id: string
    displayName: string
    status: DebtStatus
    value: number
  }[]
}

export interface Settlement {
  creator: Pick<User, 'id' | 'displayName'>
  debtor: Pick<User, 'id' | 'displayName'>
  creditor: Pick<User, 'id' | 'displayName'>
  value: number
  currency: 'TWD' | 'JPY' | 'USD'
}