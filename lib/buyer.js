// ---------------------------------------------------------------------------
// Server-side data access for the buyer dashboard.
//
// Every query is scoped to the logged-in buyer's own user id, so one buyer can
// never read another buyer's orders or download history.
//
// Collections (database: pixelmart):
//   orders  -> one document per order, with product item snapshots
//   reviews -> one document per buyer/product review (see lib/reviews.js)
//
// The functions return plain, serializable objects (ISO date strings + ready
// formatted labels) so Server Components can pass them straight to the UI.
// ---------------------------------------------------------------------------
import { ObjectId } from "mongodb"

import {
  BUYER_ORDERS_PAGE_SIZE,
  ORDERS_COLLECTION,
  ORDER_PAYMENT_STATUS,
  ORDER_STATUS,
  REVIEWS_COLLECTION,
} from "@/lib/buyer-constants"
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRelativeTime,
} from "@/lib/format"
import { getDb } from "@/lib/mongodb"

// Convert a better-auth user id string (or ObjectId) into an ObjectId.
export function toObjectId(value) {
  if (!value) return null
  if (value instanceof ObjectId) return value
  const text = String(value)
  return ObjectId.isValid(text) ? new ObjectId(text) : null
}

function toIsoDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function toNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

// Paid orders include processing orders (money received) but not cancelled /
// refunded ones.
function isPaidOrder(order) {
  return (
    order?.paymentStatus === ORDER_PAYMENT_STATUS.PAID &&
    order?.orderStatus !== ORDER_STATUS.CANCELLED &&
    order?.orderStatus !== ORDER_PAYMENT_STATUS.REFUNDED
  )
}

// A completed paid order is what unlocks downloads and review eligibility.
export function isCompletedPaidOrder(order) {
  return (
    order?.paymentStatus === ORDER_PAYMENT_STATUS.PAID &&
    order?.orderStatus === ORDER_STATUS.COMPLETED
  )
}

function serializeOrderItem(item) {
  const unitPrice = toNumber(item?.unitPrice)
  const regularPrice = toNumber(item?.regularPrice ?? unitPrice)

  return {
    productId: item?.productId ? String(item.productId) : null,
    productSlug: item?.productSlug ?? "",
    name: item?.name ?? "Digital product",
    category: item?.category ?? "",
    thumbnail: item?.thumbnail ?? null,
    sellerName: item?.sellerName ?? "PixelMart Creator",
    fileType: item?.fileType ?? "",
    unitPrice,
    regularPrice,
    unitPriceLabel: formatCurrency(unitPrice),
    regularPriceLabel: formatCurrency(regularPrice),
    quantity: Math.max(1, Math.floor(toNumber(item?.quantity) || 1)),
    lastAccessedAt: toIsoDate(item?.lastAccessedAt),
  }
}

function serializeOrder(doc) {
  const items = (Array.isArray(doc?.items) ? doc.items : []).map(
    serializeOrderItem
  )
  const totalAmount = toNumber(doc?.totalAmount)
  const createdAt = toIsoDate(doc?.createdAt)
  const paidAt = toIsoDate(doc?.payment?.paidAt)
  const orderNumber = String(doc?.orderNumber ?? "")
  const paymentStatus = doc?.paymentStatus ?? ORDER_PAYMENT_STATUS.PENDING
  const orderStatus = doc?.orderStatus ?? ORDER_STATUS.PENDING

  return {
    id: doc?._id ? String(doc._id) : "",
    orderNumber,
    detailHref: `/dashboard/buyer/purchases/${encodeURIComponent(orderNumber)}`,
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount,
    totalLabel: formatCurrency(totalAmount),
    paymentStatus,
    orderStatus,
    canDownload: isCompletedPaidOrder({
      paymentStatus,
      orderStatus,
    }),
    paymentMethod: doc?.payment?.method ?? "Card",
    transactionId: doc?.payment?.transactionId ?? "—",
    paidAt,
    paidAtLabel: paidAt ? formatDateTime(paidAt) : "—",
    billingName: doc?.payment?.billingName ?? "",
    billingEmail: doc?.payment?.billingEmail ?? "",
    createdAt,
    dateLabel: formatDate(createdAt),
    dateTimeLabel: formatDateTime(createdAt),
  }
}

// ---------------------------------------------------------------------------
// Buyer overview (/dashboard/buyer)
// ---------------------------------------------------------------------------
export async function getBuyerDashboardData(userId) {
  const buyerId = toObjectId(userId)
  const empty = {
    stats: {
      totalPurchases: 0,
      purchasesThisMonth: 0,
      totalSpent: 0,
      paidOrderCount: 0,
      averageOrderValue: 0,
      downloadableProducts: 0,
      accessedDownloads: 0,
      totalReviews: 0,
      averageRating: 0,
    },
    recentPurchases: [],
    recentDownloads: [],
  }

  if (!buyerId) return empty

  const db = await getDb()
  const [orderDocs, reviewDocs] = await Promise.all([
    db
      .collection(ORDERS_COLLECTION)
      .find({ buyerId })
      .sort({ createdAt: -1, _id: -1 })
      .toArray(),
    db.collection(REVIEWS_COLLECTION).find({ userId: buyerId }).toArray(),
  ])

  const now = new Date()
  const paidOrders = orderDocs.map(serializeOrder).filter(isPaidOrder)
  const completedPaidOrders = paidOrders.filter(isCompletedPaidOrder)

  const totalPurchases = paidOrders.reduce(
    (sum, order) => sum + order.itemCount,
    0
  )
  const totalSpent = paidOrders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  )
  const paidOrderCount = paidOrders.length
  const averageOrderValue = paidOrderCount ? totalSpent / paidOrderCount : 0

  const startOfMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  )
  const purchasesThisMonth = paidOrders
    .filter(
      (order) => order.createdAt && new Date(order.createdAt) >= startOfMonth
    )
    .reduce((sum, order) => sum + order.itemCount, 0)

  const downloadableSlugs = new Set(
    completedPaidOrders.flatMap((order) =>
      order.items.map((item) => item.productSlug).filter(Boolean)
    )
  )

  // Flatten order items into individual purchase rows (newest first).
  const allPurchases = paidOrders.flatMap((order) =>
    order.items.map((item, index) => ({
      key: `${order.orderNumber}-${item.productSlug}-${index}`,
      orderNumber: order.orderNumber,
      orderHref: order.detailHref,
      productSlug: item.productSlug,
      name: item.name,
      category: item.category,
      thumbnail: item.thumbnail,
      price: item.unitPrice,
      priceLabel: item.unitPriceLabel,
      purchasedAt: order.createdAt,
      dateLabel: order.dateLabel,
      canDownload: order.canDownload,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
    }))
  )
  allPurchases.sort(
    (a, b) => new Date(b.purchasedAt ?? 0) - new Date(a.purchasedAt ?? 0)
  )

  // Recently accessed downloads use each item's lastAccessedAt timestamp.
  const allDownloads = completedPaidOrders
    .flatMap((order) =>
      order.items
        .filter((item) => item.lastAccessedAt)
        .map((item, index) => ({
          key: `${order.orderNumber}-${item.productSlug}-access-${index}`,
          orderNumber: order.orderNumber,
          orderHref: order.detailHref,
          productSlug: item.productSlug,
          name: item.name,
          category: item.category,
          thumbnail: item.thumbnail,
          accessedAt: item.lastAccessedAt,
          accessedLabel: formatRelativeTime(item.lastAccessedAt, now),
        }))
    )
    .sort((a, b) => new Date(b.accessedAt ?? 0) - new Date(a.accessedAt ?? 0))

  const accessedSlugs = new Set(allDownloads.map((item) => item.productSlug))
  const reviewCount = reviewDocs.length
  const averageRating = reviewCount
    ? reviewDocs.reduce((sum, review) => sum + toNumber(review.rating), 0) /
      reviewCount
    : 0

  return {
    stats: {
      totalPurchases,
      purchasesThisMonth,
      totalSpent,
      paidOrderCount,
      averageOrderValue,
      downloadableProducts: downloadableSlugs.size,
      accessedDownloads: accessedSlugs.size,
      totalReviews: reviewCount,
      averageRating,
    },
    recentPurchases: allPurchases.slice(0, 4),
    recentDownloads: allDownloads.slice(0, 4),
  }
}

// Recent order activity count shown on the topbar bell. Uses the last 7 days
// plus any orders still processing.
export async function getBuyerNotificationCount(userId) {
  const buyerId = toObjectId(userId)
  if (!buyerId) return 0

  try {
    const db = await getDb()
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return await db.collection(ORDERS_COLLECTION).countDocuments({
      buyerId,
      $or: [
        { createdAt: { $gte: since } },
        {
          orderStatus: {
            $in: [ORDER_STATUS.PROCESSING, ORDER_STATUS.PENDING],
          },
        },
      ],
    })
  } catch (error) {
    console.error("Could not load buyer notifications:", error)
    return 0
  }
}

// ---------------------------------------------------------------------------
// My Purchases (/dashboard/buyer/purchases)
// ---------------------------------------------------------------------------
export async function listBuyerOrders(userId, rawPage = 1) {
  const buyerId = toObjectId(userId)
  const pageSize = BUYER_ORDERS_PAGE_SIZE
  const emptyPagination = {
    page: 1,
    pageSize,
    total: 0,
    totalPages: 1,
    from: 0,
    to: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  }

  if (!buyerId) return { orders: [], pagination: emptyPagination }

  const db = await getDb()
  const collection = db.collection(ORDERS_COLLECTION)

  const total = await collection.countDocuments({ buyerId })
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const requestedPage = Number.parseInt(String(rawPage ?? "1"), 10)
  const page = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
    totalPages
  )

  const docs = await collection
    .find({ buyerId })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .toArray()

  return {
    orders: docs.map(serializeOrder),
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      from: total === 0 ? 0 : (page - 1) * pageSize + 1,
      to: Math.min(page * pageSize, total),
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
    },
  }
}

// One order detail, always filtered by buyerId so buyers can only open their
// own orders.
export async function getBuyerOrderByNumber(userId, rawOrderNumber) {
  const buyerId = toObjectId(userId)
  const orderNumber = String(rawOrderNumber ?? "").trim()
  if (!buyerId || !orderNumber) return null

  const db = await getDb()
  const doc = await db
    .collection(ORDERS_COLLECTION)
    .findOne({ buyerId, orderNumber })

  return doc ? serializeOrder(doc) : null
}

// Record that a buyer downloaded a purchased item. Updates lastAccessedAt on
// the matching order item so "Recently Accessed Downloads" stays live.
export async function recordDownload(userId, rawOrderNumber, rawProductSlug) {
  const buyerId = toObjectId(userId)
  const orderNumber = String(rawOrderNumber ?? "").trim()
  const productSlug = String(rawProductSlug ?? "").trim()

  if (!buyerId) {
    return { ok: false, status: 401, error: "You must be signed in." }
  }
  if (!orderNumber || !productSlug) {
    return {
      ok: false,
      status: 400,
      error: "Order number and product are required.",
    }
  }

  const db = await getDb()
  const collection = db.collection(ORDERS_COLLECTION)
  const order = await collection.findOne({ buyerId, orderNumber })

  if (!order) {
    return { ok: false, status: 404, error: "Order not found." }
  }
  if (order.paymentStatus !== ORDER_PAYMENT_STATUS.PAID) {
    return {
      ok: false,
      status: 403,
      error: "Only paid orders can be downloaded.",
    }
  }
  if (order.orderStatus !== ORDER_STATUS.COMPLETED) {
    return {
      ok: false,
      status: 409,
      error: "This order is still being processed. Try again soon.",
    }
  }

  const items = Array.isArray(order.items) ? order.items : []
  if (!items.some((item) => item?.productSlug === productSlug)) {
    return {
      ok: false,
      status: 404,
      error: "That product is not part of this order.",
    }
  }

  const accessedAt = new Date()
  await collection.updateOne(
    { _id: order._id, buyerId },
    {
      $set: {
        "items.$[item].lastAccessedAt": accessedAt,
        updatedAt: accessedAt,
      },
    },
    { arrayFilters: [{ "item.productSlug": productSlug }] }
  )

  return { ok: true, status: 200, accessedAt: accessedAt.toISOString() }
}

// Shared order statuses re-exported for convenience in route handlers.
export { ORDER_PAYMENT_STATUS, ORDER_STATUS }
