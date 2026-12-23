// ---------------------------------------------------------------------------
// Buyer reviews API (/api/buyer/reviews)
//   GET  -> list the signed-in buyer's own reviews
//   POST -> create a review for a successfully purchased product
// ---------------------------------------------------------------------------
import { NextResponse } from "next/server"

import { readJsonBody, requireBuyerApi, serverError } from "@/lib/api-auth"
import { createBuyerReview, getBuyerReviews } from "@/lib/reviews"

export const dynamic = "force-dynamic"

export async function GET() {
  const auth = await requireBuyerApi()
  if (auth.response) return auth.response

  try {
    const reviews = await getBuyerReviews(auth.user.id)
    return NextResponse.json({ reviews })
  } catch (error) {
    return serverError(error, "Could not load reviews:")
  }
}

export async function POST(request) {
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
    const result = await createBuyerReview(auth.user.id, body)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      )
    }
    return NextResponse.json({ review: result.review }, { status: 201 })
  } catch (error) {
    return serverError(error, "Could not create review:")
  }
}
