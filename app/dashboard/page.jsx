// ---------------------------------------------------------------------------
// /dashboard -> role-aware redirect.
//
// This is where the navbar "Dashboard" link and the login/register success
// handlers send users. The server checks the session:
//   - guest                  -> /login
//   - role === "seller"      -> /dashboard/seller
//   - role === "buyer"       -> /dashboard/buyer
// ---------------------------------------------------------------------------
import { redirect } from "next/navigation"

import { getDashboardHref } from "@/lib/roles"
import { requireUser } from "@/lib/session"

export default async function DashboardPage() {
  const session = await requireUser()
  redirect(getDashboardHref(session.user))
}
