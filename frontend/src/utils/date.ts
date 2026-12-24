import { format, formatDistanceToNowStrict, parseISO } from 'date-fns'

export function formatRelativeTime(isoString: string | null): string {
  if (!isoString) {
    return 'Never'
  }
  const date = parseISO(isoString)
  if (Number.isNaN(date.getTime())) {
    return 'Unknown'
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSeconds < 60) {
    return 'less than a minute ago'
  }

  return formatDistanceToNowStrict(date, { addSuffix: true })
}

export function formatExactTimestamp(isoString: string | null): string {
  if (!isoString) {
    return 'Never logged in'
  }
  const date = parseISO(isoString)
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }
  return format(date, 'MMMM d, yyyy HH:mm:ss')
}

export function formatShortDate(dateOnly: string): string {
  const date = parseISO(`${dateOnly}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) {
    return dateOnly
  }
  return format(date, 'MMM d, yyyy')
}
