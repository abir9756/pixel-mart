// ---------------------------------------------------------------------------
// Shared layout for every /dashboard/* route.
//
// 1. `requireUser()` reads the better-auth session on the server and sends
//    guests to /login (see lib/session.js).
// 2. Buyers also get a live notification count from their own recent orders.
// 3. `<DashboardShell>` renders the role-aware dark sidebar, topbar, mobile
//    menu and account controls around the page content.
// ---------------------------------------------------------------------------
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getBuyerNotificationCount } from "@/lib/buyer"
import { BUYER_ROLE, getDashboardHref, getUserRole } from "@/lib/roles"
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
  const role = getUserRole(user)

  // Pass only plain, serializable fields to the client shell.
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role,
  }

  const notificationCount =
    role === BUYER_ROLE ? await getBuyerNotificationCount(user.id) : 0

  return (
    <DashboardShell user={safeUser} notificationCount={notificationCount}>
      {children}
    </DashboardShell>
  )
}
