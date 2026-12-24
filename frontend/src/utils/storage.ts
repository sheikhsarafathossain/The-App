import type { FlashMessage } from '../types/api'

const TOKEN_KEY = 'app_auth_token'
const FLASH_KEY = 'app_flash_message'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string, rememberMe: boolean): void {
  clearStoredToken()
  try {
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      sessionStorage.setItem(TOKEN_KEY, token)
    }
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage access failures.
  }
}

export function setFlashMessage(message: FlashMessage): void {
  try {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify(message))
  } catch {
    // Ignore storage access failures.
  }
}

export function consumeFlashMessage(): FlashMessage | null {
  try {
    const raw = sessionStorage.getItem(FLASH_KEY)
    if (!raw) {
      return null
    }
    sessionStorage.removeItem(FLASH_KEY)
    return JSON.parse(raw) as FlashMessage
  } catch {
    return null
  }
}
