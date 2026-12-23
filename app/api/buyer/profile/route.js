// ---------------------------------------------------------------------------
// Buyer profile API (/api/buyer/profile)
//   GET   -> current buyer profile (name, email, image, phone, bio, role)
//   PATCH -> update permitted fields only: name, image, phone, bio
//
// Email, role and account status are never written here.
// ---------------------------------------------------------------------------
import { NextResponse } from "next/server"

import { readJsonBody, requireBuyerApi, serverError } from "@/lib/api-auth"
import { getBuyerProfile, updateBuyerProfile } from "@/lib/profile"

export const dynamic = "force-dynamic"

export async function GET() {
  const auth = await requireBuyerApi()
  if (auth.response) return auth.response

  try {
    const profile = await getBuyerProfile(auth.user.id)
    if (!profile) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 })
    }
    return NextResponse.json({ profile })
  } catch (error) {
    return serverError(error, "Could not load profile:")
  }
}

export async function PATCH(request) {
  const auth = await requireBuyerApi()
  if (auth.response) return auth.response

  const body = await readJsonBody(request)
  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    )
  }

  try {
    const result = await updateBuyerProfile(auth.user.id, body)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      )
    }
    return NextResponse.json({ profile: result.profile })
  } catch (error) {
    return serverError(error, "Could not update profile:")
  }
}
