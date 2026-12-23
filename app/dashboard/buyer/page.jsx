// ---------------------------------------------------------------------------
// Buyer dashboard overview (/dashboard/buyer), private to Buyer accounts.
// Stats and lists come from the buyer's own MongoDB orders + reviews.
// ---------------------------------------------------------------------------
import { BuyerOverview } from "@/components/dashboard/buyer-overview"
import { getBuyerDashboardData } from "@/lib/buyer"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Buyer Dashboard",
  description:
    "Track your PixelMart purchases, downloads, spending and reviews.",
}

export const dynamic = "force-dynamic"

export default async function BuyerDashboardPage() {
  const session = await requireRole("buyer")
  const data = await getBuyerDashboardData(session.user.id)

  return (
    <BuyerOverview
      user={{ name: session.user.name, email: session.user.email }}
      data={data}
    />
  )
}
