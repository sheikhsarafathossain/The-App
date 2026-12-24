import { apiClient } from './client'
import type { BulkActionResponse, SortDirection, SortField, UserListResponse } from '../types/api'

export interface FetchUsersParams {
  search?: string
  sortBy: SortField
  sortDirection: SortDirection
}

export async function fetchUsers(params: FetchUsersParams): Promise<UserListResponse> {
  const { data } = await apiClient.get<UserListResponse>('/api/users', {
    params: {
      search: params.search?.trim() || undefined,
      sortBy: params.sortBy,
      sortDirection: params.sortDirection,
    },
  })
  return data
}

export async function blockUsers(userIds: string[]): Promise<BulkActionResponse> {
  const { data } = await apiClient.post<BulkActionResponse>('/api/users/block', { userIds })
  return data
}

export async function unblockUsers(userIds: string[]): Promise<BulkActionResponse> {
  const { data } = await apiClient.post<BulkActionResponse>('/api/users/unblock', { userIds })
  return data
}

export async function deleteUsers(userIds: string[]): Promise<BulkActionResponse> {
  const { data } = await apiClient.post<BulkActionResponse>('/api/users/delete', { userIds })
  return data
}

export async function deleteUnverifiedUsers(): Promise<BulkActionResponse> {
  const { data } = await apiClient.post<BulkActionResponse>('/api/users/delete-unverified')
  return data
}
