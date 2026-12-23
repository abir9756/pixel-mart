// Registration page (/register): brand panel + "Create Your Account" card.
//
// If the visitor is already logged in, send them straight to their
// role-aware dashboard instead of showing the registration form again.
import { redirect } from "next/navigation"

import { AuthLayout } from "@/components/auth/auth-layout"
import { RegisterForm } from "@/components/auth/register-form"
import { getDashboardHref } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

// Browser tab / SEO metadata for the registration page.
export const metadata = {
  title: "Create Your Account — PixelMart",
  description: "Join PixelMart and start exploring premium digital resources.",
}

export default async function Page() {
  // Already signed in? /dashboard/buyer or /dashboard/seller.
  const session = await getServerSession()

  if (session?.user) {
    redirect(getDashboardHref(session.user))
  }

  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  )
}
