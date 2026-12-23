// ---------------------------------------------------------------------------
// Buyer download tracker (/api/buyer/downloads)
//   POST { orderNumber, productSlug } -> mark the purchased item as accessed.
//
// Only the buyer's own paid + completed orders can be updated.
// ---------------------------------------------------------------------------
import { NextResponse } from "next/server"

import { readJsonBody, requireBuyerApi, serverError } from "@/lib/api-auth"
import { recordDownload } from "@/lib/buyer"

export const dynamic = "force-dynamic"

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
    const result = await recordDownload(
      auth.user.id,
      body.orderNumber,
      body.productSlug
    )
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      )
    }
    return NextResponse.json({
      success: true,
      accessedAt: result.accessedAt,
    })
  } catch (error) {
    return serverError(error, "Could not record download:")
  }
}
