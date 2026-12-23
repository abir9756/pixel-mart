// ---------------------------------------------------------------------------
// URL <-> filter state helpers for the Explore Products page.
//
// The URL query string is the single source of truth for filtering, sorting
// and pagination. The server page reads it (Next.js `searchParams`), and the
// client controls write back to it with `router.push()`.
//
// Supported query parameters:
//   category=UI+Kits&category=Photos   (repeated, or comma separated)
//   fileType=PSD&fileType=PNG          (repeated, or comma separated)
//   minPrice=10
//   maxPrice=50
//   rating=4                           (minimum average rating, 0-5)
//   sort=best-selling | price-asc | price-desc | newest
//   page=2
//
// NOTE: search is intentionally NOT wired up yet. See the TODO(search) notes
// below and in lib/products.js — the parameter is reserved for later.
// ---------------------------------------------------------------------------
import {
  DEFAULT_SORT,
  PRODUCTS_PAGE_SIZE,
  SORT_ALIASES,
  SORT_OPTIONS,
} from "@/lib/product-constants"

// Turn either a Next.js `searchParams` object or a URLSearchParams instance
// into one plain `{ key: string | string[] }` object.
function normalizeInput(input) {
  if (!input) return {}
  if (input instanceof URLSearchParams) {
    const plain = {}
    for (const key of new Set(input.keys())) {
      const values = input.getAll(key)
      plain[key] = values.length > 1 ? values : values[0]
    }
    return plain
  }
  return input
}

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value
}

// Accepts repeated values (?category=A&category=B) and/or comma separated
// values (?category=A,B), trims them and removes duplicates/empty entries.
function toList(value) {
  if (value == null) return []
  const raw = Array.isArray(value) ? value : [value]
  const items = raw
    .flatMap((item) => String(item).split(","))
    .map((item) => item.trim())
    .filter(Boolean)
  return [...new Set(items)]
}

function toNullableNumber(value) {
  if (value == null) return null
  const text = String(value).trim()
  if (!text) return null
  const number = Number(text)
  return Number.isFinite(number) ? number : null
}

const VALID_SORT_VALUES = new Set(SORT_OPTIONS.map((option) => option.value))

/**
 * Parse raw URL search params into a normalized filter object.
 * Invalid values are ignored (falling back to safe defaults) so bad URLs
 * never crash the page or the API.
 */
export function parseExploreParams(input) {
  const params = normalizeInput(input)

  // TODO(search): when search is enabled later, read the query here:
  //   const query = String(firstValue(params.q) ?? "").trim()
  // and include `query` in the returned object. The backend hook-up is marked
  // with TODO(search) in lib/products.js.

  // --- Price range -------------------------------------------------------
  let minPrice = toNullableNumber(firstValue(params.minPrice))
  let maxPrice = toNullableNumber(firstValue(params.maxPrice))

  if (minPrice != null) minPrice = Math.max(0, minPrice)
  if (maxPrice != null) maxPrice = Math.max(0, maxPrice)

  // If the range was entered backwards, flip it so it still behaves sensibly.
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    ;[minPrice, maxPrice] = [maxPrice, minPrice]
  }

  // --- Minimum rating ----------------------------------------------------
  let rating = toNullableNumber(firstValue(params.rating))
  if (rating != null) {
    rating = Math.min(5, Math.max(0, rating))
    if (rating <= 0) rating = null
  }

  // --- Sort --------------------------------------------------------------
  const rawSort = String(firstValue(params.sort) ?? "")
    .trim()
    .toLowerCase()
  const aliasSort = SORT_ALIASES[rawSort]
  const sort =
    aliasSort && VALID_SORT_VALUES.has(aliasSort) ? aliasSort : DEFAULT_SORT

  // --- Page --------------------------------------------------------------
  const rawPage = toNullableNumber(firstValue(params.page))
  const page =
    rawPage != null && rawPage >= 1 ? Math.min(100000, Math.floor(rawPage)) : 1

  return {
    categories: toList(params.category ?? params.categories),
    fileTypes: toList(params.fileType ?? params.fileTypes),
    minPrice,
    maxPrice,
    rating,
    sort,
    page,
    // pageSize is not a URL parameter; it is fixed by the catalog config.
    pageSize: PRODUCTS_PAGE_SIZE,
  }
}

/**
 * Serialize a filter object back into a query string (without the leading `?`).
 * Default values (page 1, default sort, empty inputs) are omitted to keep
 * URLs short and shareable.
 */
export function serializeExploreParams(filters = {}) {
  const params = new URLSearchParams()

  // Repeated params are used for multi-select filters.
  for (const category of filters.categories ?? []) {
    params.append("category", category)
  }
  for (const fileType of filters.fileTypes ?? []) {
    params.append("fileType", fileType)
  }

  if (filters.minPrice != null) {
    params.set("minPrice", String(filters.minPrice))
  }
  if (filters.maxPrice != null) {
    params.set("maxPrice", String(filters.maxPrice))
  }
  if (filters.rating != null) {
    params.set("rating", String(filters.rating))
  }
  if (filters.sort && filters.sort !== DEFAULT_SORT) {
    params.set("sort", filters.sort)
  }
  if (Number(filters.page) > 1) {
    params.set("page", String(filters.page))
  }

  // TODO(search): append `q` here once search is implemented.

  return params
}

/**
 * Build an /explore href from the current filters plus optional overrides
 * (e.g. `{ page: 2 }`). Used by pagination links and client-side controls.
 */
export function buildExploreHref(filters, overrides = {}) {
  const query = serializeExploreParams({ ...filters, ...overrides }).toString()
  return query ? `/explore?${query}` : "/explore"
}

/**
 * Number of filter groups currently active (used for the mobile Filters
 * badge and the "Clear all" visibility).
 */
export function countActiveFilters(filters = {}) {
  const priceActive = filters.minPrice != null || filters.maxPrice != null
  return (
    (filters.categories?.length ?? 0) +
    (filters.fileTypes?.length ?? 0) +
    (priceActive ? 1 : 0) +
    (filters.rating != null ? 1 : 0)
  )
}
