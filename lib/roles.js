// ---------------------------------------------------------------------------
// Role helpers shared by the site header, auth pages and dashboard guards.
//
// Where the role comes from:
//   - Registration saves "buyer" or "seller" on `user.role` (see lib/auth.js).
//   - better-auth returns that field on `session.user.role`.
//
// These helpers keep every role check in one place:
//   - getUserRole(user)         -> "buyer" | "seller" (safe default: "buyer")
//   - getRoleLabel(roleOrUser)  -> "Buyer" | "Seller" (for display)
//   - getDashboardHref(role...) -> "/dashboard/buyer" | "/dashboard/seller"
// ---------------------------------------------------------------------------

export const BUYER_ROLE = "buyer"
export const SELLER_ROLE = "seller"

// Normalize any stored value to one of the two supported roles.
export function normalizeRole(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase() === SELLER_ROLE
    ? SELLER_ROLE
    : BUYER_ROLE
}

// Read the normalized role from a better-auth user object.
export function getUserRole(user) {
  return normalizeRole(user?.role)
}

// Human-readable role name for badges and menus.
export function getRoleLabel(roleOrUser) {
  const role =
    typeof roleOrUser === "string"
      ? normalizeRole(roleOrUser)
      : getUserRole(roleOrUser)

  return role === SELLER_ROLE ? "Seller" : "Buyer"
}

// Role-aware dashboard URL used by the navbar, login/register redirects and
// the dashboard guards.
export function getDashboardHref(roleOrUser) {
  const role =
    typeof roleOrUser === "string"
      ? normalizeRole(roleOrUser)
      : getUserRole(roleOrUser)

  return role === SELLER_ROLE ? "/dashboard/seller" : "/dashboard/buyer"
}

// Up to two initials for the avatar fallback (e.g. "Ayesha Rahman" -> "AR").
export function getInitials(name) {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return "PM"

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("")
}
