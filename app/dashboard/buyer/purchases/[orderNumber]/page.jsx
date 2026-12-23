// ---------------------------------------------------------------------------
// Order details (/dashboard/buyer/purchases/[orderNumber]), private to Buyer.
// The order lookup includes the session buyer's id, so buyers can only view
// their own orders; anything else returns 404.
// ---------------------------------------------------------------------------
import { notFound } from "next/navigation"

import { BuyerOrderDetail } from "@/components/dashboard/buyer-order-detail"
import { getBuyerOrderByNumber } from "@/lib/buyer"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Order Details",
  description: "View your PixelMart order and transaction information.",
}

export const dynamic = "force-dynamic"

export default async function BuyerOrderDetailPage({ params }) {
  const session = await requireRole("buyer")
  const { orderNumber } = await params
  const order = await getBuyerOrderByNumber(session.user.id, orderNumber)

  if (!order) {
    notFound()
  }

  return <BuyerOrderDetail order={order} />
}
