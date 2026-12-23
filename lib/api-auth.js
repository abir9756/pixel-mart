// ---------------------------------------------------------------------------
// Helpers for buyer-only API route handlers.
//
// Each handler calls requireBuyerApi() first. It returns either:
//   { response }  -> return this NextResponse immediately (401/403)
//   { session, user } -> the request is from a signed-in buyer
// ---------------------------------------------------------------------------
import { NextResponse } from "next/server"

import { BUYER_ROLE, getUserRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export async function requireBuyerApi() {
  const session = await getServerSession()

  if (!session?.user) {
    return {
      response: NextResponse.json(
        { error: "You must be signed in to continue." },
        { status: 401 }
      ),
    }
  }

  if (getUserRole(session.user) !== BUYER_ROLE) {
    return {
      response: NextResponse.json(
        { error: "This action is only available to buyer accounts." },
        { status: 403 }
      ),
    }
  }

  return { session, user: session.user }
}

// Safely parse a JSON request body, returning null when it is malformed.
export async function readJsonBody(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export function serverError(error, message) {
  console.error(message, error)
  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 }
  )
}
