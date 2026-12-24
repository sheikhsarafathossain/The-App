import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GeometricPanel } from './GeometricPanel'

interface AuthLayoutProps {
  eyebrow: string
  heading: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ eyebrow, heading, children, footer }: AuthLayoutProps) {
  return (
    <div className="auth-split">
      <div className="auth-form-pane">
        <div>
          <Link to="/login" className="app-brand">
            THE APP
          </Link>
        </div>

        <main className="auth-form-container">
          <p className="text-muted small mb-1">{eyebrow}</p>
          <h1 className="h4 fw-bold mb-4">{heading}</h1>
          {children}
        </main>

        <div className="small text-muted d-flex flex-wrap align-items-center justify-content-between gap-2">
          {footer}
        </div>
      </div>

      <div className="auth-visual-pane">
        <GeometricPanel />
      </div>
    </div>
  )
}
