// ---------------------------------------------------------------------------
// Public products API: GET /api/products
//
// Query parameters (same format as the /explore page URL):
//   ?category=UI+Kits&fileType=FIG&minPrice=10&maxPrice=50&rating=4
//   &sort=price-asc&page=2
//
// Response:
//   { products, filters, facets, pagination }
//
// Search is intentionally disabled for now (see lib/explore-params.js).
// Only approved products are ever returned — that rule lives inside
// `listProducts()` in lib/products.js so the page and this API share it.
// ---------------------------------------------------------------------------
import { listProducts } from "@/lib/products"

export const dynamic = "force-dynamic"

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const result = await listProducts(searchParams)
    return Response.json(result)
  } catch (error) {
    // Keep database/server details out of the public response.
    console.error("GET /api/products failed:", error)
    return Response.json(
      { error: "Unable to load products right now." },
      { status: 500 }
    )
  }
}
