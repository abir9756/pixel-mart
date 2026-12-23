// ---------------------------------------------------------------------------
// Shared layout for every /dashboard/* route.
//
// 1. `requireUser()` reads the better-auth session on the server and sends
//    guests to /login (see lib/session.js).
// 2. Only the fields the UI needs are passed to the client shell.
// 3. `<DashboardShell>` renders the role-aware sidebar, mobile menu, avatar
//    and sign-out button around the page content.
// ---------------------------------------------------------------------------
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getUserRole } from "@/lib/roles"
import { requireUser } from "@/lib/session"

export const metadata = {
  title: {
    default: "Dashboard — PixelMart",
    template: "%s — PixelMart",
  },
  description:
    "Your role-aware PixelMart dashboard for buying and selling digital products.",
}

export default async function DashboardLayout({ children }) {
  const session = await requireUser()
  const user = session.user

  // Pass only plain, serializable fields to the client shell.
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: getUserRole(user),
  }

  return <DashboardShell user={safeUser}>{children}</DashboardShell>
}
