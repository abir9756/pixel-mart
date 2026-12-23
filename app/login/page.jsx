// Login page (/login): single centered "Welcome Back!" card on a light
// lavender background (no dark brand panel, matching the reference).
//
// If the visitor is already logged in, send them straight to their
// role-aware dashboard instead of showing the login form again.
import { redirect } from "next/navigation"

import { LoginForm } from "@/components/auth/login-form"
import { getDashboardHref } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

// Browser tab / SEO metadata for the login page.
export const metadata = {
  title: "Log In — PixelMart",
  description:
    "Log in to your PixelMart account to buy digital products or manage your store.",
}

export default async function Page() {
  // Already signed in? /dashboard/buyer or /dashboard/seller.
  const session = await getServerSession()

  if (session?.user) {
    redirect(getDashboardHref(session.user))
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f4f5fc] p-3 sm:p-5">
      <div className="w-full max-w-[430px]">
        <LoginForm />
      </div>
    </main>
  )
}
