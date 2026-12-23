// ---------------------------------------------------------------------------
// Shared constants for the public marketplace catalog (/explore).
//
// This file is safe to import from both server and client components, so it
// must NOT import the MongoDB driver or any server-only code.
// ---------------------------------------------------------------------------

// MongoDB collection that stores products.
export const PRODUCTS_COLLECTION = "products"

// A product is publicly visible ONLY when its status is "approved".
// Seller dashboards will later create products with "pending" or "rejected"
// statuses; those must never leak into the public catalog or public API.
export const PRODUCT_STATUS = {
  APPROVED: "approved",
  PENDING: "pending",
  REJECTED: "rejected",
}

// Public catalog page size (matches the 12 products per page in the design).
export const PRODUCTS_PAGE_SIZE = 12

// Sort options shown in the "Sort by" dropdown.
export const SORT_OPTIONS = [
  { value: "best-selling", label: "Best Selling" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Recently Added" },
]

export const DEFAULT_SORT = "best-selling"

// Friendly URL aliases -> canonical sort values. This keeps external links
// like ?sort=popular or ?sort=price-low-to-high working.
export const SORT_ALIASES = {
  "best-selling": "best-selling",
  "most-popular": "best-selling",
  popular: "best-selling",
  "price-asc": "price-asc",
  "price-low-to-high": "price-asc",
  "low-to-high": "price-asc",
  "price-desc": "price-desc",
  "price-high-to-low": "price-desc",
  "high-to-low": "price-desc",
  newest: "newest",
  recent: "newest",
  "recently-added": "newest",
  latest: "newest",
}

// Rating filter choices. The backend accepts any number from 0-5; the UI
// offers the common "N stars & above" thresholds.
export const RATING_OPTIONS = [
  { value: 4, label: "4★ & above" },
  { value: 3, label: "3★ & above" },
  { value: 2, label: "2★ & above" },
]

// Bounds for the price-range slider in the filter sidebar. The Min/Max text
// inputs can still be used for prices outside this range.
export const PRICE_SLIDER_MAX = 200

// Preferred display order for filter options. Options that exist in the
// database but are not listed here are appended alphabetically by the server.
export const CATEGORY_ORDER = [
  "UI Kits",
  "Graphics & Illustrations",
  "Templates",
  "Icons",
  "Photos",
  "3D Assets",
  "Music & Audio",
  "Code & Themes",
]

export const FILE_TYPE_ORDER = ["PSD", "AI", "PNG", "FIG", "ZIP", "JPG"]
