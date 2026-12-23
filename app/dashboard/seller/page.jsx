// ---------------------------------------------------------------------------
// Seller dashboard (/dashboard/seller).
//
// Access control:
//   - Guests are redirected to /login.
//   - Buyers who open this URL are redirected to /dashboard/buyer.
//   - Sellers see the seller overview from lib/dashboard-data.js.
// ---------------------------------------------------------------------------
import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { sellerDashboard } from "@/lib/dashboard-data"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Seller Dashboard",
  description:
    "Manage your PixelMart store, revenue and recent sales in one place.",
}

export default async function SellerDashboardPage() {
  const session = await requireRole("seller")

  return <DashboardOverview config={sellerDashboard} user={session.user} />
}
