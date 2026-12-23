// ---------------------------------------------------------------------------
// Buyer dashboard (/dashboard/buyer).
//
// Access control:
//   - Guests are redirected to /login.
//   - Sellers who open this URL are redirected to /dashboard/seller.
//   - Buyers see the buyer overview from lib/dashboard-data.js.
// ---------------------------------------------------------------------------
import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { buyerDashboard } from "@/lib/dashboard-data"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Buyer Dashboard",
  description:
    "Track your PixelMart orders, downloads and saved digital products.",
}

export default async function BuyerDashboardPage() {
  const session = await requireRole("buyer")

  return <DashboardOverview config={buyerDashboard} user={session.user} />
}
