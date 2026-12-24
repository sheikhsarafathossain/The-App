export type UserStatus = 'unverified' | 'active' | 'blocked'

export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  title: string | null
  company: string | null
  status: UserStatus
  createdAt: string
  lastLoginAt: string | null
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: AuthenticatedUser
  message: string
}

export interface MessageResponse {
  message: string
}

export interface ActivityPoint {
  date: string
  count: number
}

export interface UserListItem {
  id: string
  name: string
  email: string
  title: string | null
  company: string | null
  status: UserStatus
  createdAt: string
  lastLoginAt: string | null
  lastActivityAt: string | null
  activity: ActivityPoint[]
}

export type SortField = 'name' | 'email' | 'status' | 'lastLoginAt' | 'createdAt'
export type SortDirection = 'asc' | 'desc'

export interface UserListResponse {
  items: UserListItem[]
  totalCount: number
  unverifiedCount: number
  sortBy: SortField
  sortDirection: SortDirection
}

export interface BulkActionResponse {
  affectedCount: number
  selfAffected: boolean
  message: string
}

export interface ApiErrorPayload {
  code: string
  message: string
  errors?: Record<string, string[]>
}

export interface FlashMessage {
  variant: 'success' | 'danger' | 'warning' | 'info'
  text: string
}
