// ---------------------------------------------------------------------------
// Server-side review service for the buyer dashboard.
//
// Rules enforced here (not only in the UI):
//   - Only a signed-in buyer can create/update/delete their own reviews.
//   - A review can only be created for a product the buyer purchased in a
//     successfully completed (paid + completed) order.
//   - One review per buyer per product.
//   - Buyers can only update/delete reviews whose userId matches their own.
// ---------------------------------------------------------------------------
import {
  ORDERS_COLLECTION,
  ORDER_PAYMENT_STATUS,
  ORDER_STATUS,
  PRODUCTS_COLLECTION,
  REVIEW_LIMITS,
  REVIEWS_COLLECTION,
  SUCCESSFUL_ORDER_QUERY,
} from "@/lib/buyer-constants"
import { PRODUCT_STATUS } from "@/lib/product-constants"
import { toObjectId } from "@/lib/buyer"
import { formatDate } from "@/lib/format"
import { getDb } from "@/lib/mongodb"

function toIsoDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function serializeReview(doc) {
  const createdAt = toIsoDate(doc?.createdAt)
  const updatedAt = toIsoDate(doc?.updatedAt)
  const createdTime = createdAt ? new Date(createdAt).getTime() : 0
  const updatedTime = updatedAt ? new Date(updatedAt).getTime() : 0

  return {
    id: doc?._id ? String(doc._id) : "",
    productId: doc?.productId ? String(doc.productId) : null,
    productSlug: doc?.productSlug ?? "",
    productName: doc?.productName ?? "Digital product",
    productThumbnail: doc?.productThumbnail ?? null,
    productCategory: doc?.productCategory ?? "",
    rating: Math.min(
      REVIEW_LIMITS.MAX_RATING,
      Math.max(REVIEW_LIMITS.MIN_RATING, Number(doc?.rating) || 1)
    ),
    comment: doc?.comment ?? "",
    createdAt,
    updatedAt,
    dateLabel: formatDate(createdAt),
    isEdited: Boolean(
      updatedTime && createdTime && updatedTime - createdTime > 1000
    ),
  }
}

// Validate rating + comment from a request body.
export function parseReviewInput(body) {
  const rating = Number(body?.rating)
  if (
    !Number.isInteger(rating) ||
    rating < REVIEW_LIMITS.MIN_RATING ||
    rating > REVIEW_LIMITS.MAX_RATING
  ) {
    return {
      error: `Please choose a rating between ${REVIEW_LIMITS.MIN_RATING} and ${REVIEW_LIMITS.MAX_RATING} stars.`,
    }
  }

  const comment = typeof body?.comment === "string" ? body.comment.trim() : ""

  if (comment.length < REVIEW_LIMITS.MIN_COMMENT) {
    return {
      error: `Please write at least ${REVIEW_LIMITS.MIN_COMMENT} characters in your review.`,
    }
  }
  if (comment.length > REVIEW_LIMITS.MAX_COMMENT) {
    return {
      error: `Your review must be ${REVIEW_LIMITS.MAX_COMMENT} characters or fewer.`,
    }
  }

  return { value: { rating, comment } }
}

// All reviews written by the buyer, newest first.
export async function getBuyerReviews(userId) {
  const buyerId = toObjectId(userId)
  if (!buyerId) return []

  const db = await getDb()
  const docs = await db
    .collection(REVIEWS_COLLECTION)
    .find({ userId: buyerId })
    .sort({ createdAt: -1, _id: -1 })
    .toArray()

  return docs.map(serializeReview)
}

// Products from the buyer's completed paid orders that have not been reviewed
// yet. Current product details are read from the products collection so the
// review always links to the live catalog item.
async function getPurchasedProducts(userId) {
  const buyerId = toObjectId(userId)
  if (!buyerId) return []

  const db = await getDb()
  const orders = await db
    .collection(ORDERS_COLLECTION)
    .find({
      buyerId,
      paymentStatus: ORDER_PAYMENT_STATUS.PAID,
      orderStatus: ORDER_STATUS.COMPLETED,
    })
    .sort({ createdAt: -1, _id: -1 })
    .toArray()

  if (orders.length === 0) return []

  // Preserve newest purchase order and only keep the first occurrence of each
  // product slug.
  const purchaseBySlug = new Map()
  for (const order of orders) {
    for (const item of Array.isArray(order.items) ? order.items : []) {
      const slug = item?.productSlug
      if (!slug || purchaseBySlug.has(slug)) continue
      purchaseBySlug.set(slug, {
        orderNumber: order.orderNumber ?? "",
        orderHref: `/dashboard/buyer/purchases/${encodeURIComponent(
          order.orderNumber ?? ""
        )}`,
        purchasedAt: order.createdAt ?? null,
      })
    }
  }

  const slugs = [...purchaseBySlug.keys()]
  const products = await db
    .collection(PRODUCTS_COLLECTION)
    .find({
      slug: { $in: slugs },
      status: PRODUCT_STATUS.APPROVED,
    })
    .toArray()
  const productBySlug = new Map(
    products.map((product) => [product.slug, product])
  )

  const purchases = []
  for (const slug of slugs) {
    const product = productBySlug.get(slug)
    if (!product) continue
    const purchase = purchaseBySlug.get(slug)
    purchases.push({
      productId: String(product._id),
      productSlug: product.slug,
      name: product.name ?? "Digital product",
      category: product.category ?? "",
      thumbnail: product.thumbnail ?? null,
      fileType: product.fileType ?? "",
      orderNumber: purchase.orderNumber,
      orderHref: purchase.orderHref,
      purchasedAtLabel: formatDate(purchase.purchasedAt),
    })
  }

  return purchases
}

export async function getReviewableProducts(userId) {
  const buyerId = toObjectId(userId)
  if (!buyerId) return []

  const db = await getDb()
  const [purchases, reviews] = await Promise.all([
    getPurchasedProducts(userId),
    db
      .collection(REVIEWS_COLLECTION)
      .find(
        { userId: buyerId },
        { projection: { productId: 1, productSlug: 1 } }
      )
      .toArray(),
  ])

  const reviewedProductIds = new Set(
    reviews.map((review) => String(review.productId))
  )
  const reviewedSlugs = new Set(
    reviews.map((review) => review.productSlug).filter(Boolean)
  )

  return purchases.filter(
    (product) =>
      !reviewedProductIds.has(product.productId) &&
      !reviewedSlugs.has(product.productSlug)
  )
}

// Data needed by /dashboard/buyer/reviews (list + "Write a Review" options).
export async function getBuyerReviewsPageData(userId) {
  const [reviews, reviewable] = await Promise.all([
    getBuyerReviews(userId),
    getReviewableProducts(userId),
  ])
  return { reviews, reviewable }
}

// Create a review for a successfully purchased product.
export async function createBuyerReview(userId, body) {
  const buyerId = toObjectId(userId)
  if (!buyerId) {
    return { ok: false, status: 401, error: "You must be signed in." }
  }

  const parsed = parseReviewInput(body)
  if (parsed.error) {
    return { ok: false, status: 400, error: parsed.error }
  }

  const productSlug =
    typeof body?.productSlug === "string" ? body.productSlug.trim() : ""
  if (!productSlug) {
    return {
      ok: false,
      status: 400,
      error: "Please choose a product to review.",
    }
  }

  const db = await getDb()
  const product = await db
    .collection(PRODUCTS_COLLECTION)
    .findOne({ slug: productSlug, status: PRODUCT_STATUS.APPROVED })

  if (!product) {
    return {
      ok: false,
      status: 404,
      error: "That product could not be found in the catalog.",
    }
  }

  // Eligibility check: the buyer must have a paid + completed order with this
  // product in it. No other path can create a review.
  const eligibleOrder = await db.collection(ORDERS_COLLECTION).findOne({
    buyerId,
    ...SUCCESSFUL_ORDER_QUERY,
    "items.productSlug": productSlug,
  })

  if (!eligibleOrder) {
    return {
      ok: false,
      status: 403,
      error: "You can only review products from your completed purchases.",
    }
  }

  const existing = await db.collection(REVIEWS_COLLECTION).findOne({
    userId: buyerId,
    $or: [{ productId: product._id }, { productSlug }],
  })
  if (existing) {
    return {
      ok: false,
      status: 409,
      error: "You have already reviewed this product.",
    }
  }

  const now = new Date()
  const reviewDoc = {
    userId: buyerId,
    productId: product._id,
    productSlug: product.slug,
    productName: product.name ?? "Digital product",
    productThumbnail: product.thumbnail ?? null,
    productCategory: product.category ?? "",
    rating: parsed.value.rating,
    comment: parsed.value.comment,
    createdAt: now,
    updatedAt: now,
  }

  try {
    const result = await db.collection(REVIEWS_COLLECTION).insertOne(reviewDoc)
    return {
      ok: true,
      status: 201,
      review: serializeReview({ ...reviewDoc, _id: result.insertedId }),
    }
  } catch (error) {
    if (error?.code === 11000) {
      return {
        ok: false,
        status: 409,
        error: "You have already reviewed this product.",
      }
    }
    throw error
  }
}

// Update one of the buyer's own reviews. Product cannot be changed.
export async function updateBuyerReview(userId, reviewId, body) {
  const buyerId = toObjectId(userId)
  const _id = toObjectId(reviewId)
  if (!buyerId || !_id) {
    return { ok: false, status: 404, error: "Review not found." }
  }

  const parsed = parseReviewInput(body)
  if (parsed.error) {
    return { ok: false, status: 400, error: parsed.error }
  }

  const db = await getDb()
  const collection = db.collection(REVIEWS_COLLECTION)
  const updatedAt = new Date()
  const result = await collection.updateOne(
    { _id, userId: buyerId },
    {
      $set: {
        rating: parsed.value.rating,
        comment: parsed.value.comment,
        updatedAt,
      },
    }
  )

  if (result.matchedCount === 0) {
    return { ok: false, status: 404, error: "Review not found." }
  }

  const updated = await collection.findOne({ _id, userId: buyerId })
  return { ok: true, status: 200, review: serializeReview(updated) }
}

// Delete one of the buyer's own reviews.
export async function deleteBuyerReview(userId, reviewId) {
  const buyerId = toObjectId(userId)
  const _id = toObjectId(reviewId)
  if (!buyerId || !_id) {
    return { ok: false, status: 404, error: "Review not found." }
  }

  const db = await getDb()
  const result = await db
    .collection(REVIEWS_COLLECTION)
    .deleteOne({ _id, userId: buyerId })

  if (result.deletedCount === 0) {
    return { ok: false, status: 404, error: "Review not found." }
  }

  return { ok: true, status: 200 }
}
