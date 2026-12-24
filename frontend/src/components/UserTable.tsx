import { useEffect, useRef } from 'react'
import type { SortDirection, SortField, UserListItem } from '../types/api'
import { formatExactTimestamp, formatRelativeTime } from '../utils/date'
import { ActivitySparkline } from './ActivitySparkline'
import { HoverTooltip } from './HoverTooltip'

interface UserTableProps {
  users: UserListItem[]
  selectedIds: Set<string>
  sortBy: SortField
  sortDirection: SortDirection
  isLoading: boolean
  hasFilter: boolean
  onSort: (field: SortField) => void
  onToggleRow: (userId: string) => void
  onToggleAll: () => void
}

function renderSortIcon(active: boolean, direction: SortDirection) {
  if (!active) {
    return <i className="bi bi-arrow-down-up text-muted opacity-50 small" aria-hidden="true" />
  }
  return (
    <i
      className={`bi ${direction === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down'} text-primary small`}
      aria-hidden="true"
    />
  )
}

function formatSubtitle(user: UserListItem): string {
  const parts = [user.title, user.company].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : 'N/A'
}

export function UserTable({
  users,
  selectedIds,
  sortBy,
  sortDirection,
  isLoading,
  hasFilter,
  onSort,
  onToggleRow,
  onToggleAll,
}: UserTableProps) {
  const selectAllRef = useRef<HTMLInputElement | null>(null)
  const visibleIds = users.map((u) => u.id)
  const selectedVisibleCount = visibleIds.filter((id) => selectedIds.has(id)).length
  const allSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length
  const someSelected = selectedVisibleCount > 0 && !allSelected

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  const sortableHeader = (field: SortField, label: string) => {
    const isActive = sortBy === field
    return (
      <button
        type="button"
        className="sort-header-btn"
        onClick={() => onSort(field)}
        aria-label={`Sort by ${label}`}
      >
        <span>{label}</span>
        {renderSortIcon(isActive, sortDirection)}
      </button>
    )
  }

  return (
    <div className="table-responsive">
      <table className="table users-table align-middle">
        <thead>
          <tr>
            <th scope="col" className="col-checkbox">
              <input
                ref={selectAllRef}
                type="checkbox"
                className="form-check-input"
                aria-label="Select or deselect all visible users"
                checked={allSelected}
                disabled={visibleIds.length === 0}
                onChange={onToggleAll}
              />
            </th>
            <th scope="col" className="col-name">{sortableHeader('name', 'Name')}</th>
            <th scope="col" className="col-email">{sortableHeader('email', 'Email')}</th>
            <th scope="col" className="col-status">{sortableHeader('status', 'Status')}</th>
            <th scope="col" className="col-last-seen">{sortableHeader('lastLoginAt', 'Last seen')}</th>
            <th scope="col" className="col-created">{sortableHeader('createdAt', 'Registered')}</th>
          </tr>
        </thead>

        <tbody>
          {isLoading && users.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center text-muted py-4">
                Loading users...
              </td>
            </tr>
          ) : users.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center text-muted py-4">
                {hasFilter ? 'No users match the current filter.' : 'No users found.'}
              </td>
            </tr>
          ) : (
            users.map((user) => {
              const isSelected = selectedIds.has(user.id)
              const isBlocked = user.status === 'blocked'
              const statusLabel = user.status.charAt(0).toUpperCase() + user.status.slice(1)
              const lastSeenIso = user.lastLoginAt
              const relativeLastSeen = formatRelativeTime(lastSeenIso)
              const exactLastSeen = formatExactTimestamp(lastSeenIso)
              const relativeRegistered = formatRelativeTime(user.createdAt)
              const exactRegistered = formatExactTimestamp(user.createdAt)

              return (
                <tr
                  key={user.id}
                  className={`${isSelected ? 'row-selected ' : ''}${isBlocked ? 'user-row-blocked' : ''}`}
                >
                  <td className="col-checkbox">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      aria-label={`Select ${user.name}`}
                      checked={isSelected}
                      onChange={() => onToggleRow(user.id)}
                    />
                  </td>

                  <td>
                    <div className="user-primary-name fw-medium">{user.name}</div>
                    <div className="user-secondary-meta">{formatSubtitle(user)}</div>
                  </td>

                  <td className="user-email-cell text-nowrap">{user.email}</td>

                  <td className="text-nowrap">
                    <span className={`status-badge status-badge-${user.status}`}>
                      {statusLabel}
                    </span>
                  </td>

                  <td className="text-nowrap">
                    <div>
                      <HoverTooltip
                        id={`tooltip-last-seen-${user.id}`}
                        text={exactLastSeen}
                        showDelay={150}
                      >
                        <span className="last-seen-label">{relativeLastSeen}</span>
                      </HoverTooltip>
                    </div>
                    <ActivitySparkline userId={user.id} points={user.activity} />
                  </td>

                  <td className="text-nowrap">
                    <HoverTooltip
                      id={`tooltip-created-${user.id}`}
                      text={exactRegistered}
                      showDelay={150}
                    >
                      <span className="last-seen-label text-muted">{relativeRegistered}</span>
                    </HoverTooltip>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
