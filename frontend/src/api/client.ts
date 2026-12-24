import axios, { AxiosError } from 'axios'
import type { ApiErrorPayload } from '../types/api'
import { getStoredToken } from '../utils/storage'

const baseURL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

type UnauthorizedHandler = (payload: ApiErrorPayload | null) => void

let unauthorizedHandler: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const requestUrl = error.config?.url ?? ''
    const isAuthEntryEndpoint =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register') ||
      requestUrl.includes('/api/auth/verify')

    if (error.response?.status === 401 && !isAuthEntryEndpoint && unauthorizedHandler) {
      unauthorizedHandler(error.response.data ?? null)
    }

    return Promise.reject(error)
  },
)

export function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const payload = error.response?.data
    if (payload?.message) {
      return payload.message
    }
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }
    if (!error.response) {
      return 'Unable to reach the server. Check your connection and try again.'
    }
  }
  return fallback
}
