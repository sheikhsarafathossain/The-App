import type { FlashMessage } from '../types/api'

interface StatusBannerProps {
  message: FlashMessage | null
  onDismiss?: () => void
}

export function StatusBanner({ message, onDismiss }: StatusBannerProps) {
  if (!message) {
    return null
  }

  return (
    <div className="status-banner-container">
      <div
        className={`alert alert-${message.variant} d-flex align-items-center justify-content-between gap-2`}
        role={message.variant === 'danger' ? 'alert' : 'status'}
      >
        <div className="d-flex align-items-center gap-2">
          <i
            className={`bi ${
              message.variant === 'success'
                ? 'bi-check-circle-fill'
                : message.variant === 'danger'
                  ? 'bi-exclamation-triangle-fill'
                  : message.variant === 'warning'
                    ? 'bi-exclamation-circle-fill'
                    : 'bi-info-circle-fill'
            }`}
            aria-hidden="true"
          />
          <span>{message.text}</span>
        </div>

        {onDismiss && (
          <button
            type="button"
            className="btn-close btn-sm"
            aria-label="Dismiss message"
            onClick={onDismiss}
          />
        )}
      </div>
    </div>
  )
}
