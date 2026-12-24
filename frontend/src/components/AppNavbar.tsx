import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AppNavbar() {
  const { user, logout } = useAuth()

  const statusLabel = user
    ? user.status.charAt(0).toUpperCase() + user.status.slice(1)
    : ''

  return (
    <header className="app-navbar">
      <div className="container-xl d-flex flex-wrap align-items-center justify-content-between gap-2 py-3">
        <Link to="/users" className="app-brand">
          THE APP
        </Link>

        {user && (
          <div className="d-flex flex-wrap align-items-center gap-3">
            <div className="d-flex align-items-center gap-2 text-end">
              <div className="lh-sm">
                <div className="fw-semibold small">{user.name}</div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {user.email}
                </div>
              </div>
              <span className={`status-badge status-badge-${user.status}`}>
                {statusLabel}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => logout({ variant: 'info', text: 'You have been signed out.' })}
            >
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
