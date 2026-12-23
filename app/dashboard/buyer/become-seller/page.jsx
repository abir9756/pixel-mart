// ---------------------------------------------------------------------------
// Become a Seller (/dashboard/buyer/become-seller), private to Buyer accounts.
//
// Seller accounts are redirected to their own dashboard by requireRole().
// The application + admin review flow is design-only for now (see
// components/dashboard/become-seller.jsx).
// ---------------------------------------------------------------------------
import { BecomeSeller } from "@/components/dashboard/become-seller"
import { getBuyerProfile } from "@/lib/profile"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Become a Seller",
  description:
    "Apply to open your own digital product storefront on PixelMart.",
}

export const dynamic = "force-dynamic"

export default async function BecomeSellerPage() {
  const session = await requireRole("buyer")
  const profile = await getBuyerProfile(session.user.id)

  return (
    <BecomeSeller
      applicant={{
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        phone: profile?.phone ?? "",
      }}
    />
  )
}
