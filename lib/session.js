// ---------------------------------------------------------------------------
// Server-side session helpers (used by Server Components only).
//
// In Next.js 16 `headers()` is async, and better-auth reads the session cookie
// from those request headers:
//   auth.api.getSession({ headers: await headers() })
//
// Dashboard pages use:
//   - requireUser()          -> redirects guests to /login
//   - requireRole("buyer")   -> also redirects sellers to /dashboard/seller
//   - requireRole("seller")  -> also redirects buyers to /dashboard/buyer
// ---------------------------------------------------------------------------
import { headers } from "next/headers"
import { redirect, unstable_rethrow } from "next/navigation"

import { auth } from "@/lib/auth"
import { getDashboardHref, getUserRole, normalizeRole } from "@/lib/roles"

// Returns the better-auth session `{ session, user }`, or null if there is no
// valid cookie. If the database is unavailable we treat the visitor as logged
// out instead of crashing the page.
export async function getServerSession() {
  try {
    return await auth.api.getSession({ headers: await headers() })
  } catch (error) {
    // Next.js uses internal thrown errors to opt a route into dynamic
    // rendering; rethrow those before handling real database/auth errors.
    unstable_rethrow(error)
    console.error("Could not read the current session:", error)
    return null
  }
}

// Require any logged-in user. Unauthenticated visitors go to /login.
export async function requireUser() {
  const session = await getServerSession()

  if (!session?.user) {
    redirect("/login")
  }

  return session
}

// Require a specific role. Logged-in users with the other role are sent to
// their own dashboard instead of seeing a forbidden page.
export async function requireRole(requiredRole) {
  const session = await requireUser()
  const actualRole = getUserRole(session.user)

  if (actualRole !== normalizeRole(requiredRole)) {
    redirect(getDashboardHref(actualRole))
  }

  return session
}
