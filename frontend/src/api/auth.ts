import { apiClient } from './client'
import type { AuthResponse, AuthenticatedUser, MessageResponse } from '../types/api'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  title?: string
  company?: string
}

export interface LoginPayload {
  email: string
  password: string
  rememberMe: boolean
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/register', payload)
  return data
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', payload)
  return data
}

export async function verifyEmailToken(token: string): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>('/api/auth/verify', { token })
  return data
}

export async function fetchCurrentUser(): Promise<AuthenticatedUser> {
  const { data } = await apiClient.get<AuthenticatedUser>('/api/auth/me')
  return data
}
