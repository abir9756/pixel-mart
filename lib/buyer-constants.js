// ---------------------------------------------------------------------------
// Shared constants for buyer dashboard collections and validation limits.
//
// Client-safe: no MongoDB or server-only imports here.
// ---------------------------------------------------------------------------

// MongoDB collections used by the buyer dashboard.
export const ORDERS_COLLECTION = "orders"
export const REVIEWS_COLLECTION = "reviews"
export const USERS_COLLECTION = "user"
export const PRODUCTS_COLLECTION = "products"

// Orders table page size (matches the 5-row reference table per page).
export const BUYER_ORDERS_PAGE_SIZE = 5

// Stored order statuses.
export const ORDER_PAYMENT_STATUS = {
  PAID: "paid",
  PENDING: "pending",
  FAILED: "failed",
  REFUNDED: "refunded",
}

export const ORDER_STATUS = {
  COMPLETED: "completed",
  PROCESSING: "processing",
  PENDING: "pending",
  CANCELLED: "cancelled",
}

// A "successfully purchased" product = paid + completed order. Only these
// products are eligible for reviews and downloads.
export const SUCCESSFUL_ORDER_QUERY = {
  paymentStatus: ORDER_PAYMENT_STATUS.PAID,
  orderStatus: ORDER_STATUS.COMPLETED,
}

// Review validation limits (shared by client form + server API).
export const REVIEW_LIMITS = {
  MIN_RATING: 1,
  MAX_RATING: 5,
  MIN_COMMENT: 4,
  MAX_COMMENT: 1000,
}

// Profile validation limits (shared by client form + server API).
export const PROFILE_LIMITS = {
  MIN_NAME: 2,
  MAX_NAME: 80,
  MAX_PHONE: 30,
  MAX_BIO: 500,
  MAX_IMAGE_URL: 2000,
}

// Buttons/links in the buyer dashboard sidebar:
//   Dashboard -> /dashboard/buyer
//   Purchases -> /dashboard/buyer/purchases
//   Reviews   -> /dashboard/buyer/reviews
//   Profile   -> /dashboard/buyer/profile
//   Become a Seller -> /dashboard/buyer/become-seller (design-only for now)
