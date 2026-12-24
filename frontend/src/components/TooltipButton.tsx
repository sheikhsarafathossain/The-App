import type { ReactNode } from 'react'
import { HoverTooltip } from './HoverTooltip'

interface TooltipButtonProps {
  id: string
  tooltip: string
  className: string
  disabled?: boolean
  ariaLabel: string
  onClick: () => void
  children: ReactNode
}

export function TooltipButton({
  id,
  tooltip,
  className,
  disabled = false,
  ariaLabel,
  onClick,
  children,
}: TooltipButtonProps) {
  return (
    <HoverTooltip id={id} text={tooltip}>
      <span className="d-inline-flex" tabIndex={disabled ? 0 : undefined}>
        <button
          type="button"
          className={className}
          disabled={disabled}
          aria-label={ariaLabel}
          onClick={onClick}
          style={disabled ? { pointerEvents: 'none' } : undefined}
        >
          {children}
        </button>
      </span>
    </HoverTooltip>
  )
}
