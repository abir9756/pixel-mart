"use client"

// Shared sign-out action used by the home navbar and the dashboard sidebar.
//
// How it works:
//   1. `authClient.signOut()` asks better-auth to clear the session cookie.
//   2. A toast confirms the result.
//   3. The user is sent back to `redirectTo` (home by default) and the router
//      is refreshed so server components re-read the logged-out session.
import { useState } from "react"
import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"

export function useSignOut({ redirectTo = "/" } = {}) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function signOut() {
    if (isSigningOut) return

    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.add({
          title: "Sign out failed",
          description:
            error.message || "Could not sign you out. Please try again.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Signed out",
        description: "You have been logged out of PixelMart.",
        type: "success",
      })
      router.push(redirectTo)
      router.refresh()
    } catch (error) {
      toast.add({
        title: "Sign out failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while signing out.",
        type: "error",
      })
    } finally {
      setIsSigningOut(false)
    }
  }

  return { signOut, isSigningOut }
}
