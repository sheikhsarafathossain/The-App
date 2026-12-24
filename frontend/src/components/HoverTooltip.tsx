import type { ReactElement } from 'react'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'

interface HoverTooltipProps {
  id: string
  text: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  showDelay?: number
  children: ReactElement
}

const FIXED_POPPER_CONFIG = {
  strategy: 'fixed' as const,
  modifiers: [
    {
      name: 'offset',
      options: {
        offset: [0, 6],
      },
    },
    {
      name: 'preventOverflow',
      options: {
        padding: 8,
      },
    },
  ],
}

export function HoverTooltip({
  id,
  text,
  placement = 'top',
  showDelay = 180,
  children,
}: HoverTooltipProps) {
  return (
    <OverlayTrigger
      placement={placement}
      delay={{ show: showDelay, hide: 0 }}
      transition={false}
      trigger={['hover', 'focus']}
      popperConfig={FIXED_POPPER_CONFIG}
      overlay={
        <Tooltip id={id} className="app-tooltip">
          {text}
        </Tooltip>
      }
    >
      {children}
    </OverlayTrigger>
  )
}
