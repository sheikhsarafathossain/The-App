import { useCallback, useEffect, useState } from 'react'
import { fetchCurrentUser } from '../api/auth'
import { extractErrorMessage } from '../api/client'
import {
  blockUsers,
  deleteUnverifiedUsers,
  deleteUsers,
  fetchUsers,
  unblockUsers,
} from '../api/users'
import { AppNavbar } from '../components/AppNavbar'
import { StatusBanner } from '../components/StatusBanner'
import { UserTable } from '../components/UserTable'
import { UserTableToolbar } from '../components/UserTableToolbar'
import { useAuth } from '../context/AuthContext'
import type {
  BulkActionResponse,
  FlashMessage,
  SortDirection,
  SortField,
  UserListItem,
} from '../types/api'
import { consumeFlashMessage } from '../utils/storage'

export function UsersPage() {
  const { user: currentUser, updateUser, logout } = useAuth()

  const [users, setUsers] = useState<UserListItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [unverifiedCount, setUnverifiedCount] = useState(0)
  const [sortBy, setSortBy] = useState<SortField>('lastLoginAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [filterInput, setFilterInput] = useState('')
  const [debouncedFilter, setDebouncedFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState<FlashMessage | null>(() => consumeFlashMessage())

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedFilter(filterInput.trim())
    }, 250)
    return () => window.clearTimeout(timer)
  }, [filterInput])

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetchUsers({
        search: debouncedFilter || undefined,
        sortBy,
        sortDirection,
      })
      setUsers(response.items)
      setTotalCount(response.totalCount)
      setUnverifiedCount(response.unverifiedCount)

      const availableIds = new Set(response.items.map((item) => item.id))
      setSelectedIds((prev) => {
        const next = new Set<string>()
        for (const id of prev) {
          if (availableIds.has(id)) {
            next.add(id)
          }
        }
        return next
      })
    } catch (error) {
      setStatusMessage({
        variant: 'danger',
        text: extractErrorMessage(error, 'Failed to load users.'),
      })
    } finally {
      setIsLoading(false)
    }
  }, [debouncedFilter, sortBy, sortDirection])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortBy(field)
    setSortDirection(field === 'lastLoginAt' || field === 'createdAt' ? 'desc' : 'asc')
  }

  const handleToggleRow = (userId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) {
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
  }

  const handleToggleAll = () => {
    const visibleIds = users.map((item) => item.id)
    if (visibleIds.length === 0) {
      return
    }

    const allVisibleSelected = visibleIds.every((id) => selectedIds.has(id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allVisibleSelected) {
        for (const id of visibleIds) {
          next.delete(id)
        }
      } else {
        for (const id of visibleIds) {
          next.add(id)
        }
      }
      return next
    })
  }

  const executeBulkAction = async (
    action: () => Promise<BulkActionResponse>,
    fallbackError: string,
    clearSelection: boolean,
  ) => {
    setIsBusy(true)
    setStatusMessage(null)
    try {
      const result = await action()
      if (result.selfAffected) {
        logout({ variant: 'warning', text: result.message })
        return
      }

      if (clearSelection) {
        setSelectedIds(new Set())
      }

      setStatusMessage({
        variant: result.affectedCount > 0 ? 'success' : 'info',
        text: result.message,
      })

      await loadUsers()
      if (currentUser) {
        const refreshed = await fetchCurrentUser()
        updateUser(refreshed)
      }
    } catch (error) {
      setStatusMessage({
        variant: 'danger',
        text: extractErrorMessage(error, fallbackError),
      })
    } finally {
      setIsBusy(false)
    }
  }

  const handleBlock = () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) {
      return
    }
    void executeBulkAction(() => blockUsers(ids), 'Failed to block selected users.', true)
  }

  const handleUnblock = () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) {
      return
    }
    void executeBulkAction(() => unblockUsers(ids), 'Failed to unblock selected users.', true)
  }

  const handleDelete = () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) {
      return
    }
    void executeBulkAction(() => deleteUsers(ids), 'Failed to delete selected users.', true)
  }

  const handleDeleteUnverified = () => {
    void executeBulkAction(
      () => deleteUnverifiedUsers(),
      'Failed to delete unverified users.',
      true,
    )
  }

  const selectedCount = selectedIds.size

  return (
    <div className="users-page min-vh-100 d-flex flex-column bg-white">
      <AppNavbar />

      <main className="container-xl py-4 flex-grow-1">
        <div className="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-3">
          <h1 className="h4 fw-semibold mb-0">Users</h1>
          <span className="text-muted small">
            {debouncedFilter
              ? `Showing ${users.length} of ${totalCount} users`
              : `${totalCount} ${totalCount === 1 ? 'user' : 'users'} total`}
            {selectedCount > 0 ? ` · ${selectedCount} selected` : ''}
          </span>
        </div>

        <StatusBanner message={statusMessage} onDismiss={() => setStatusMessage(null)} />

        <section className="users-panel" aria-label="User management table">
          <UserTableToolbar
            selectedCount={selectedCount}
            unverifiedCount={unverifiedCount}
            isBusy={isBusy}
            filterText={filterInput}
            onFilterChange={setFilterInput}
            onBlock={handleBlock}
            onUnblock={handleUnblock}
            onDelete={handleDelete}
            onDeleteUnverified={handleDeleteUnverified}
          />

          <UserTable
            users={users}
            selectedIds={selectedIds}
            sortBy={sortBy}
            sortDirection={sortDirection}
            isLoading={isLoading}
            hasFilter={Boolean(debouncedFilter)}
            onSort={handleSort}
            onToggleRow={handleToggleRow}
            onToggleAll={handleToggleAll}
          />
        </section>
      </main>
    </div>
  )
}
