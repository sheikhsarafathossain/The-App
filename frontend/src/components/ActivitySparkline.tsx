import type { ActivityPoint } from '../types/api'
import { formatShortDate } from '../utils/date'
import { HoverTooltip } from './HoverTooltip'

interface ActivitySparklineProps {
  userId: string
  points: ActivityPoint[]
}

export function ActivitySparkline({ userId, points }: ActivitySparklineProps) {
  const maxCount = Math.max(1, ...points.map((p) => p.count))

  return (
    <div className="sparkline-container" aria-label="7-day activity chart">
      {points.map((point) => {
        const height = point.count === 0 ? 3 : Math.max(5, Math.round((point.count / maxCount) * 20))
        const label =
          point.count === 0
            ? `${formatShortDate(point.date)}: no activity`
            : `${formatShortDate(point.date)}: ${point.count} ${point.count === 1 ? 'event' : 'events'}`

        return (
          <HoverTooltip
            key={point.date}
            id={`spark-${userId}-${point.date}`}
            text={label}
            showDelay={120}
          >
            <span className="sparkline-slot" aria-label={label}>
              <span
                className={`sparkline-bar${point.count === 0 ? ' is-empty' : ''}`}
                style={{ height: `${height}px` }}
              />
            </span>
          </HoverTooltip>
        )
      })}
    </div>
  )
}
