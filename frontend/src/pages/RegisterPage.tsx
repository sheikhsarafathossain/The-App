import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../api/auth'
import { extractErrorMessage } from '../api/client'
import { AuthLayout } from '../components/AuthLayout'
import { StatusBanner } from '../components/StatusBanner'
import { useAuth } from '../context/AuthContext'
import type { FlashMessage } from '../types/api'
import { setFlashMessage } from '../utils/storage'

export function RegisterPage() {
  const navigate = useNavigate()
  const { completeAuth, isAuthenticated, isLoading } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<FlashMessage | null>(null)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/users', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) {
      setStatusMessage({ variant: 'danger', text: 'Please enter your name.' })
      return
    }
    if (!email.trim()) {
      setStatusMessage({ variant: 'danger', text: 'Please enter your e-mail address.' })
      return
    }
    if (!password) {
      setStatusMessage({ variant: 'danger', text: 'Password cannot be empty.' })
      return
    }

    setIsSubmitting(true)
    setStatusMessage(null)

    try {
      const response = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        title: title.trim() || undefined,
        company: company.trim() || undefined,
      })
      setFlashMessage({ variant: 'success', text: response.message })
      completeAuth(response.token, response.user, false)
      navigate('/users', { replace: true })
    } catch (error) {
      setStatusMessage({
        variant: 'danger',
        text: extractErrorMessage(error, 'Registration failed. Please review your details and try again.'),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Start your journey"
      heading="Create Your Account"
      footer={
        <span>
          Already have an account? <Link to="/login">Sign in</Link>
        </span>
      }
    >
      <StatusBanner message={statusMessage} onDismiss={() => setStatusMessage(null)} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="register-name" className="form-label small text-muted mb-1">
            Full name
          </label>
          <div className="auth-input-wrapper">
            <input
              id="register-name"
              type="text"
              className="form-control"
              placeholder="Alex Clare"
              autoComplete="name"
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <i className="bi bi-person-fill auth-input-icon" aria-hidden="true" />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="register-email" className="form-label small text-muted mb-1">
            E-mail
          </label>
          <div className="auth-input-wrapper">
            <input
              id="register-email"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <i className="bi bi-envelope-fill auth-input-icon" aria-hidden="true" />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="register-password" className="form-label small text-muted mb-1">
            Password
          </label>
          <div className="auth-input-wrapper">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              placeholder="Any non-empty password"
              autoComplete="new-password"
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

        <div className="row g-2 mb-3">
          <div className="col-sm-6">
            <label htmlFor="register-title" className="form-label small text-muted mb-1">
              Position <span className="text-muted">(optional)</span>
            </label>
            <input
              id="register-title"
              type="text"
              className="form-control"
              placeholder="Engineer"
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="col-sm-6">
            <label htmlFor="register-company" className="form-label small text-muted mb-1">
              Company <span className="text-muted">(optional)</span>
            </label>
            <input
              id="register-company"
              type="text"
              className="form-control"
              placeholder="Acme Corp."
              maxLength={120}
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
    </AuthLayout>
  )
}
