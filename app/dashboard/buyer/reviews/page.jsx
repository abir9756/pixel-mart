// ---------------------------------------------------------------------------
// My Reviews (/dashboard/buyer/reviews), private to Buyer accounts.
//
// Lists the buyer's own reviews and the products from their completed paid
// orders that are still eligible for a review. Create / edit / delete actions
// call /api/buyer/reviews, which re-checks ownership and purchase eligibility.
// ---------------------------------------------------------------------------
import { BuyerReviews } from "@/components/dashboard/buyer-reviews"
import { getBuyerReviewsPageData } from "@/lib/reviews"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "My Reviews",
  description: "Read, write and manage your PixelMart product reviews.",
}

export const dynamic = "force-dynamic"

export default async function BuyerReviewsPage() {
  const session = await requireRole("buyer")
  const { reviews, reviewable } = await getBuyerReviewsPageData(session.user.id)

  return <BuyerReviews reviews={reviews} reviewable={reviewable} />
}
