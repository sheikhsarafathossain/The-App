import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchCurrentUser } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import type { AuthenticatedUser, FlashMessage } from '../types/api'
import { clearStoredToken, getStoredToken, setFlashMessage, setStoredToken } from '../utils/storage'

interface AuthContextValue {
  user: AuthenticatedUser | null
  isLoading: boolean
  isAuthenticated: boolean
  completeAuth: (token: string, user: AuthenticatedUser, rememberMe: boolean) => void
  updateUser: (user: AuthenticatedUser) => void
  logout: (flash?: FlashMessage) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => getStoredToken() !== null)

  const logout = useCallback(
    (flash?: FlashMessage) => {
      clearStoredToken()
      setUser(null)
      if (flash) {
        setFlashMessage(flash)
      }
      navigate('/login', { replace: true })
    },
    [navigate],
  )

  useEffect(() => {
    setUnauthorizedHandler((payload) => {
      clearStoredToken()
      setUser(null)
      const text =
        payload?.message ??
        'Your session is no longer valid. Please sign in again.'
      setFlashMessage({ variant: 'warning', text })
      navigate('/login', { replace: true })
    })

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [navigate])

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    fetchCurrentUser()
      .then((currentUser) => {
        if (!cancelled) {
          setUser(currentUser)
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearStoredToken()
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const completeAuth = useCallback((token: string, nextUser: AuthenticatedUser, rememberMe: boolean) => {
    setStoredToken(token, rememberMe)
    setUser(nextUser)
    setIsLoading(false)
  }, [])

  const updateUser = useCallback((nextUser: AuthenticatedUser) => {
    setUser(nextUser)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      completeAuth,
      updateUser,
      logout,
    }),
    [user, isLoading, completeAuth, updateUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
