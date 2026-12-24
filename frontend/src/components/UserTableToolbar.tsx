import { TooltipButton } from './TooltipButton'

interface UserTableToolbarProps {
  selectedCount: number
  unverifiedCount: number
  isBusy: boolean
  filterText: string
  onFilterChange: (value: string) => void
  onBlock: () => void
  onUnblock: () => void
  onDelete: () => void
  onDeleteUnverified: () => void
}

export function UserTableToolbar({
  selectedCount,
  unverifiedCount,
  isBusy,
  filterText,
  onFilterChange,
  onBlock,
  onUnblock,
  onDelete,
  onDeleteUnverified,
}: UserTableToolbarProps) {
  const hasSelection = selectedCount > 0
  const hasUnverified = unverifiedCount > 0

  return (
    <div className="users-toolbar" role="toolbar" aria-label="User management actions">
      <div className="users-toolbar-actions">
        <TooltipButton
          id="tooltip-block"
          tooltip={
            hasSelection
              ? `Block ${selectedCount} selected ${selectedCount === 1 ? 'user' : 'users'}`
              : 'Select at least one user to block'
          }
          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1 px-3"
          disabled={!hasSelection || isBusy}
          ariaLabel="Block selected users"
          onClick={onBlock}
        >
          <i className="bi bi-lock-fill" aria-hidden="true" />
          <span>Block</span>
        </TooltipButton>

        <TooltipButton
          id="tooltip-unblock"
          tooltip={
            hasSelection
              ? `Unblock ${selectedCount} selected ${selectedCount === 1 ? 'user' : 'users'}`
              : 'Select at least one user to unblock'
          }
          className="btn btn-outline-secondary btn-sm toolbar-icon-btn"
          disabled={!hasSelection || isBusy}
          ariaLabel="Unblock selected users"
          onClick={onUnblock}
        >
          <i className="bi bi-unlock-fill" aria-hidden="true" />
        </TooltipButton>

        <TooltipButton
          id="tooltip-delete"
          tooltip={
            hasSelection
              ? `Delete ${selectedCount} selected ${selectedCount === 1 ? 'user' : 'users'}`
              : 'Select at least one user to delete'
          }
          className="btn btn-outline-danger btn-sm toolbar-icon-btn"
          disabled={!hasSelection || isBusy}
          ariaLabel="Delete selected users"
          onClick={onDelete}
        >
          <i className="bi bi-trash3-fill" aria-hidden="true" />
        </TooltipButton>

        <TooltipButton
          id="tooltip-delete-unverified"
          tooltip={
            hasUnverified
              ? `Delete all unverified users (${unverifiedCount})`
              : 'No unverified users to delete'
          }
          className="btn btn-outline-danger btn-sm toolbar-icon-btn"
          disabled={!hasUnverified || isBusy}
          ariaLabel="Delete all unverified users"
          onClick={onDeleteUnverified}
        >
          <i className="bi bi-person-x-fill" aria-hidden="true" />
        </TooltipButton>
      </div>

      <div className="users-toolbar-filter">
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Filter"
          aria-label="Filter users"
          value={filterText}
          onChange={(event) => onFilterChange(event.target.value)}
        />
      </div>
    </div>
  )
}
