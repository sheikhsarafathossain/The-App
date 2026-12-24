import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { verifyEmailToken } from '../api/auth'
import { extractErrorMessage } from '../api/client'
import { AuthLayout } from '../components/AuthLayout'
import { StatusBanner } from '../components/StatusBanner'
import { useAuth } from '../context/AuthContext'
import type { FlashMessage } from '../types/api'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const token = searchParams.get('token')?.trim() ?? ''

  const [isVerifying, setIsVerifying] = useState(Boolean(token))
  const [statusMessage, setStatusMessage] = useState<FlashMessage | null>(() =>
    token
      ? null
      : { variant: 'danger', text: 'Verification token is missing from this link.' },
  )

  useEffect(() => {
    if (!token) {
      return
    }

    let cancelled = false
    setIsVerifying(true)

    verifyEmailToken(token)
      .then((response) => {
        if (!cancelled) {
          setStatusMessage({ variant: 'success', text: response.message })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setStatusMessage({
            variant: 'danger',
            text: extractErrorMessage(error, 'Unable to verify this e-mail address.'),
          })
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsVerifying(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <AuthLayout
      eyebrow="Account verification"
      heading="E-mail Confirmation"
      footer={
        <Link to={isAuthenticated ? '/users' : '/login'}>
          {isAuthenticated ? 'Go to user management' : 'Return to sign in'}
        </Link>
      }
    >
      {isVerifying ? (
        <p className="text-muted">Verifying your e-mail address...</p>
      ) : (
        <StatusBanner message={statusMessage} />
      )}

      <Link to={isAuthenticated ? '/users' : '/login'} className="btn btn-primary w-100 mt-2">
        {isAuthenticated ? 'Open User Management' : 'Sign In'}
      </Link>
    </AuthLayout>
  )
}
