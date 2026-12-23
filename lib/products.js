// ---------------------------------------------------------------------------
// Public product catalog queries (server-side only).
//
// Used by:
//   - app/explore/page.jsx      (server component renders the page)
//   - app/api/products/route.js (public JSON API)
//
// Both call `listProducts()`, so filtering, sorting, pagination and the
// "approved products only" rule are implemented ONCE on the backend.
//
// Product document shape stored in MongoDB (`products` collection):
//   {
//     name: "Modern UI Kit",              // product name
//     slug: "modern-ui-kit",              // used in /products/[slug] links
//     thumbnail: "/images/products/...",  // card image URL
//     category: "UI Kits",
//     price: 40,                          // regular price
//     discountPrice: 24,                  // optional sale price; null/omitted = no discount
//     sellerName: "Alex Rivera",
//     sellerAvatar: null,                 // optional image URL (initials used when null)
//     rating: 4.8,                        // average rating (0-5)
//     reviewCount: 12500,
//     fileType: "FIG",                    // PSD, AI, PNG, FIG, ZIP, JPG...
//     salesCount: 990,                    // used by "Best Selling" sort
//     status: "approved",                 // "approved" | "pending" | "rejected"
//     createdAt: Date,
//     updatedAt: Date,
//   }
//
// Effective price = discountPrice (when it is a valid number lower than price),
// otherwise price. Price filtering and price sorting both use effective price.
// ---------------------------------------------------------------------------
import {
  CATEGORY_ORDER,
  FILE_TYPE_ORDER,
  PRODUCTS_COLLECTION,
  PRODUCTS_PAGE_SIZE,
  PRODUCT_STATUS,
  RATING_OPTIONS,
} from "@/lib/product-constants"
import { parseExploreParams } from "@/lib/explore-params"
import { getDb } from "@/lib/mongodb"

// A discount only counts when `discountPrice` is a number >= 0 and lower than
// the regular `price`. Anything else (null, missing, higher) falls back to price.
const HAS_VALID_DISCOUNT = {
  $and: [
    { $isNumber: "$discountPrice" },
    { $gte: ["$discountPrice", 0] },
    { $lt: ["$discountPrice", { $ifNull: ["$price", 0] }] },
  ],
}

// Computed price every filter/sort/card uses.
const EFFECTIVE_PRICE_EXPR = {
  $cond: [HAS_VALID_DISCOUNT, "$discountPrice", { $ifNull: ["$price", 0] }],
}

// Build the aggregation stages shared by the count + items queries.
function buildBasePipeline(filters) {
  // PUBLIC VISIBILITY RULE: every query starts with status "approved".
  // Nothing from the URL can loosen or override this condition, so pending /
  // rejected products are never returned by the page or the public API.
  const match = { status: PRODUCT_STATUS.APPROVED }

  if (filters.categories.length > 0) {
    match.category = { $in: filters.categories }
  }
  if (filters.fileTypes.length > 0) {
    match.fileType = { $in: filters.fileTypes }
  }
  if (filters.rating != null) {
    match.rating = { $gte: filters.rating }
  }

  // TODO(search): when search is implemented later, add a case-insensitive
  // name/category match here, e.g.:
  //   if (filters.query) {
  //     match.name = { $regex: escapeRegExp(filters.query), $options: "i" }
  //   }
  // (the `q` URL parameter parsing is marked with TODO(search) in
  // lib/explore-params.js).

  const pipeline = [
    { $match: match },
    { $addFields: { effectivePrice: EFFECTIVE_PRICE_EXPR } },
  ]

  // Price range filter works on the effective (sale) price.
  const priceRange = {}
  if (filters.minPrice != null) priceRange.$gte = filters.minPrice
  if (filters.maxPrice != null) priceRange.$lte = filters.maxPrice
  if (Object.keys(priceRange).length > 0) {
    pipeline.push({ $match: { effectivePrice: priceRange } })
  }

  return pipeline
}

// Sort stage for the dropdown options. `_id` is always the final tiebreaker
// so pagination is stable across requests.
function buildSortStage(sort) {
  switch (sort) {
    case "price-asc":
      return { effectivePrice: 1, _id: 1 }
    case "price-desc":
      return { effectivePrice: -1, _id: 1 }
    case "newest":
      return { createdAt: -1, _id: -1 }
    case "best-selling":
    default:
      // Most sold first; rating breaks ties; _id keeps ordering deterministic.
      return { salesCount: -1, rating: -1, _id: 1 }
  }
}

function toFiniteNumber(value) {
  // Note: Number(null) === 0 and Number("") === 0, so treat empty values as
  // missing instead of turning a null discountPrice into a $0 sale price.
  if (value == null || value === "") return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

// Convert a MongoDB document into the plain object sent to the page / API.
function toCardProduct(doc) {
  const price = toFiniteNumber(doc.price) ?? 0
  const rawDiscount = toFiniteNumber(doc.discountPrice)
  const hasDiscount =
    rawDiscount != null && rawDiscount >= 0 && rawDiscount < price
  const effectivePrice =
    toFiniteNumber(doc.effectivePrice) ?? (hasDiscount ? rawDiscount : price)
  const rating = toFiniteNumber(doc.rating) ?? 0

  return {
    id: doc._id?.toString?.() ?? String(doc._id ?? ""),
    name: doc.name ?? "Untitled product",
    slug: doc.slug ?? "",
    thumbnail: doc.thumbnail ?? null,
    category: doc.category ?? "",
    // `price` is the regular price; `discountPrice` is the optional lower
    // sale price; `currentPrice` is what the buyer actually pays.
    price,
    discountPrice: hasDiscount ? rawDiscount : null,
    currentPrice: effectivePrice,
    sellerName: doc.sellerName ?? doc.seller?.name ?? "PixelMart Creator",
    sellerAvatar: doc.sellerAvatar ?? doc.seller?.avatar ?? null,
    rating: Math.round(rating * 10) / 10,
    reviewCount: Math.max(0, Math.floor(toFiniteNumber(doc.reviewCount) ?? 0)),
    fileType: doc.fileType ?? "",
    salesCount: Math.max(0, Math.floor(toFiniteNumber(doc.salesCount) ?? 0)),
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : doc.createdAt
          ? String(doc.createdAt)
          : null,
  }
}

function orderOptionValues(values, preferredOrder) {
  const rank = new Map(preferredOrder.map((value, index) => [value, index]))
  return [...values].sort((a, b) => {
    const rankA = rank.has(a) ? rank.get(a) : Number.MAX_SAFE_INTEGER
    const rankB = rank.has(b) ? rank.get(b) : Number.MAX_SAFE_INTEGER
    if (rankA !== rankB) return rankA - rankB
    return String(a).localeCompare(String(b))
  })
}

// Counts for the filter sidebar. These are computed over ALL approved products
// (not the currently filtered subset) so options stay visible while narrowing
// other filters. The sidebar adds back any selected value that no longer has
// matching products so an active filter can always be unchecked.
async function getCatalogFacets(collection) {
  // One $facet pass computes every count over the approved catalog.
  const facetStage = {
    categories: [
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $match: { _id: { $type: "string", $ne: "" } } },
    ],
    fileTypes: [
      { $group: { _id: "$fileType", count: { $sum: 1 } } },
      { $match: { _id: { $type: "string", $ne: "" } } },
    ],
  }
  for (const option of RATING_OPTIONS) {
    // e.g. rating4 = how many approved products have rating >= 4
    facetStage[`rating${option.value}`] = [
      { $match: { rating: { $gte: option.value } } },
      { $count: "count" },
    ]
  }

  const [row] = await collection
    .aggregate([
      { $match: { status: PRODUCT_STATUS.APPROVED } },
      { $facet: facetStage },
    ])
    .toArray()

  const categories = orderOptionValues(
    (row?.categories ?? []).map((item) => item._id),
    CATEGORY_ORDER
  ).map((value) => ({
    value,
    label: value,
    count: row.categories.find((item) => item._id === value)?.count ?? 0,
  }))

  const fileTypes = orderOptionValues(
    (row?.fileTypes ?? []).map((item) => item._id),
    FILE_TYPE_ORDER
  ).map((value) => ({
    value,
    label: value,
    count: row.fileTypes.find((item) => item._id === value)?.count ?? 0,
  }))

  const ratings = RATING_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    count: row?.[`rating${option.value}`]?.[0]?.count ?? 0,
  }))

  return { categories, fileTypes, ratings }
}

// Keep selected filter values in the list even if they currently match 0
// products (for example after a category was renamed or removed).
function mergeSelectedOptions(options, selectedValues) {
  const existing = new Set(options.map((option) => option.value))
  const merged = [...options]
  for (const value of selectedValues) {
    if (!existing.has(value)) {
      merged.push({ value, label: value, count: 0 })
    }
  }
  return merged
}

/**
 * Fetch one page of approved products plus the metadata needed by the UI.
 *
 * @param {object|URLSearchParams} rawSearchParams URL query params
 * @returns {Promise<{
 *   products: object[],
 *   filters: object,
 *   facets: { categories: object[], fileTypes: object[] },
 *   pagination: {
 *     page: number, pageSize: number, total: number, totalPages: number,
 *     from: number, to: number, hasPreviousPage: boolean, hasNextPage: boolean
 *   }
 * }>}
 */
export async function listProducts(rawSearchParams) {
  // 1. Normalize URL params (invalid values fall back to defaults).
  const filters = parseExploreParams(rawSearchParams)

  // 2. Connect + run the shared count/facet queries in parallel.
  const db = await getDb()
  const collection = db.collection(PRODUCTS_COLLECTION)
  const basePipeline = buildBasePipeline(filters)

  const [totalRows, rawFacets] = await Promise.all([
    collection.aggregate([...basePipeline, { $count: "total" }]).toArray(),
    getCatalogFacets(collection),
  ])

  const total = totalRows[0]?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE))

  // Clamp the page into range (e.g. an old ?page=5 link after filters reduced
  // the result count) so the user always sees the nearest valid page.
  const page = Math.min(filters.page, totalPages)
  const skip = (page - 1) * PRODUCTS_PAGE_SIZE

  // 3. Fetch the paginated page of sorted products.
  const docs =
    total === 0
      ? []
      : await collection
          .aggregate([
            ...basePipeline,
            { $sort: buildSortStage(filters.sort) },
            { $skip: skip },
            { $limit: PRODUCTS_PAGE_SIZE },
            {
              $project: {
                name: 1,
                slug: 1,
                thumbnail: 1,
                category: 1,
                price: 1,
                discountPrice: 1,
                sellerName: 1,
                sellerAvatar: 1,
                rating: 1,
                reviewCount: 1,
                fileType: 1,
                salesCount: 1,
                createdAt: 1,
                effectivePrice: 1,
              },
            },
          ])
          .toArray()

  const products = docs.map(toCardProduct)

  // 4. Include selected options in facets so checked filters always render.
  const facets = {
    categories: mergeSelectedOptions(rawFacets.categories, filters.categories),
    fileTypes: mergeSelectedOptions(rawFacets.fileTypes, filters.fileTypes),
    ratings: rawFacets.ratings,
  }

  return {
    products,
    filters: { ...filters, page },
    facets,
    pagination: {
      page,
      pageSize: PRODUCTS_PAGE_SIZE,
      total,
      totalPages,
      from: total === 0 ? 0 : skip + 1,
      to: total === 0 ? 0 : skip + products.length,
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
    },
  }
}

/**
 * Fetch ONE approved product by its URL slug for the public details page.
 * Returns null when the slug does not exist OR the product is not approved,
 * so pending/rejected products are indistinguishable from missing ones and
 * never leak publicly.
 */
export async function getProductBySlug(slug) {
  if (typeof slug !== "string" || !slug.trim()) return null

  const db = await getDb()
  const doc = await db.collection(PRODUCTS_COLLECTION).findOne(
    { slug: slug.trim(), status: PRODUCT_STATUS.APPROVED },
    {
      projection: {
        name: 1,
        slug: 1,
        thumbnail: 1,
        category: 1,
        price: 1,
        discountPrice: 1,
        sellerName: 1,
        sellerAvatar: 1,
        rating: 1,
        reviewCount: 1,
        fileType: 1,
        salesCount: 1,
        createdAt: 1,
      },
    }
  )

  return doc ? toCardProduct(doc) : null
}
