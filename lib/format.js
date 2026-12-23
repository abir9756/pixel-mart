// ---------------------------------------------------------------------------
// Shared formatting helpers for buyer dashboard data and UI.
//
// Everything here is deterministic (UTC dates, en-US formatting) so server
// components can pre-format labels and avoid hydration mismatches.
// ---------------------------------------------------------------------------

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

const numberFormatter = new Intl.NumberFormat("en-US")

function toDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

// 24 -> "$24.00", 204 -> "$204.00"
export function formatCurrency(amount) {
  const value = Number(amount)
  return currencyFormatter.format(Number.isFinite(value) ? value : 0)
}

// "2026-12-15T..." -> "Dec 15, 2026"
export function formatDate(value) {
  const date = toDate(value)
  return date ? dateFormatter.format(date) : "—"
}

// "2026-12-15T10:24:00Z" -> "Dec 15, 2026, 10:24 AM"
export function formatDateTime(value) {
  const date = toDate(value)
  return date ? dateTimeFormatter.format(date) : "—"
}

// 12500 -> "12,500"
export function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0)
}

// "2026-12-23T14:00:00Z" -> "2 hours ago" / "just now" / "3 days ago"
export function formatRelativeTime(value, now = new Date()) {
  const date = toDate(value)
  if (!date) return ""

  const diffMs = Math.max(0, now.getTime() - date.getTime())
  const minutes = Math.floor(diffMs / 60000)

  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return formatDate(date)
}
