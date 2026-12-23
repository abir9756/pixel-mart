// ---------------------------------------------------------------------------
// My Profile (/dashboard/buyer/profile), private to Buyer accounts.
//
// The profile is loaded from MongoDB (not just the auth session) so phone and
// bio are always current. Name, photo, phone and bio can be edited; email,
// role and account status are read-only.
// ---------------------------------------------------------------------------
import { BuyerProfile } from "@/components/dashboard/buyer-profile"
import { getBuyerProfile } from "@/lib/profile"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "My Profile",
  description: "Manage your PixelMart profile information.",
}

export const dynamic = "force-dynamic"

export default async function BuyerProfilePage() {
  const session = await requireRole("buyer")
  const profile = await getBuyerProfile(session.user.id)

  // The account can only be missing if it was deleted after the session was
  // issued; fall back to the session fields so the page still renders.
  const initialProfile = profile ?? {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    image: session.user.image ?? null,
    phone: "",
    bio: "",
    role: "buyer",
    status: "Active",
  }

  return <BuyerProfile profile={initialProfile} />
}
