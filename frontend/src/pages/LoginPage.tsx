import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../api/auth'
import { extractErrorMessage } from '../api/client'
import { AuthLayout } from '../components/AuthLayout'
import { StatusBanner } from '../components/StatusBanner'
import { useAuth } from '../context/AuthContext'
import type { FlashMessage } from '../types/api'
import { consumeFlashMessage } from '../utils/storage'

export function LoginPage() {
  const navigate = useNavigate()
  const { completeAuth, isAuthenticated, isLoading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<FlashMessage | null>(() => consumeFlashMessage())

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/users', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      setStatusMessage({ variant: 'danger', text: 'Please enter your e-mail address.' })
      return
    }
    if (!password) {
      setStatusMessage({ variant: 'danger', text: 'Please enter your password.' })
      return
    }

    setIsSubmitting(true)
    setStatusMessage(null)

    try {
      const response = await loginUser({
        email: email.trim(),
        password,
        rememberMe,
      })
      completeAuth(response.token, response.user, rememberMe)
      navigate('/users', { replace: true })
    } catch (error) {
      setStatusMessage({
        variant: 'danger',
        text: extractErrorMessage(error, 'Sign in failed. Please check your credentials and try again.'),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Start your journey"
      heading="Sign In to The App"
      footer={
        <span>
          Don&apos;t have an account? <Link to="/register">Sign up</Link>
        </span>
      }
    >
      <StatusBanner message={statusMessage} onDismiss={() => setStatusMessage(null)} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="login-email" className="form-label small text-muted mb-1">
            E-mail
          </label>
          <div className="auth-input-wrapper">
            <input
              id="login-email"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <i className="bi bi-envelope-fill auth-input-icon" aria-hidden="true" />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="login-password" className="form-label small text-muted mb-1">
            Password
          </label>
          <div className="auth-input-wrapper">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              placeholder="Enter password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="auth-input-icon-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="form-check mb-3">
          <input
            id="login-remember"
            type="checkbox"
            className="form-check-input"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />
          <label htmlFor="login-remember" className="form-check-label small">
            Remember me
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
          {isSubmitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  )
}
