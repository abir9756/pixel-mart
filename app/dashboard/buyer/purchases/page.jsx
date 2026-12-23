// ---------------------------------------------------------------------------
// My Purchases (/dashboard/buyer/purchases), private to Buyer accounts.
// Orders are looked up by the signed-in buyer's own user id and paginated by
// the `?page=` query param.
// ---------------------------------------------------------------------------
import { BuyerPurchases } from "@/components/dashboard/buyer-purchases"
import { listBuyerOrders } from "@/lib/buyer"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "My Purchases",
  description: "View your PixelMart orders, payments and downloads.",
}

export const dynamic = "force-dynamic"

export default async function BuyerPurchasesPage({ searchParams }) {
  const session = await requireRole("buyer")
  const resolvedSearchParams = (await searchParams) ?? {}
  const rawPage = Array.isArray(resolvedSearchParams.page)
    ? resolvedSearchParams.page[0]
    : resolvedSearchParams.page

  const { orders, pagination } = await listBuyerOrders(session.user.id, rawPage)

  return <BuyerPurchases orders={orders} pagination={pagination} />
}
