// ---------------------------------------------------------------------------
// Single review API (/api/buyer/reviews/[id])
//   PATCH/PUT -> update the buyer's own review (rating + comment)
//   DELETE    -> delete the buyer's own review
//
// The service filters by { _id, userId } so another buyer's review id returns
// 404 and can never be changed.
// ---------------------------------------------------------------------------
import { NextResponse } from "next/server"

import { readJsonBody, requireBuyerApi, serverError } from "@/lib/api-auth"
import { deleteBuyerReview, updateBuyerReview } from "@/lib/reviews"

export const dynamic = "force-dynamic"

async function handleUpdate(request, context) {
  const auth = await requireBuyerApi()
  if (auth.response) return auth.response

  const { id } = await context.params
  const body = await readJsonBody(request)
  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    )
  }

  try {
    const result = await updateBuyerReview(auth.user.id, id, body)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      )
    }
    return NextResponse.json({ review: result.review })
  } catch (error) {
    return serverError(error, "Could not update review:")
  }
}

export async function PATCH(request, context) {
  return handleUpdate(request, context)
}

export async function PUT(request, context) {
  return handleUpdate(request, context)
}

export async function DELETE(_request, context) {
  const auth = await requireBuyerApi()
  if (auth.response) return auth.response

  const { id } = await context.params

  try {
    const result = await deleteBuyerReview(auth.user.id, id)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      )
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError(error, "Could not delete review:")
  }
}
