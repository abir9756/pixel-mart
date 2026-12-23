// ---------------------------------------------------------------------------
// Seed demo buyer dashboard data (orders + reviews + profile defaults).
//
// Run with:
//   npm.cmd run seed:buyer
//
// Idempotent:
//   - Orders are upserted by their unique orderNumber.
//   - Reviews are only inserted on first run ($setOnInsert), so edits made by
//     the buyer in the UI are never overwritten.
//   - Phone/bio defaults are filled only when those fields are empty.
//
// The buyer dashboard reads everything from MongoDB, so seeding for every
// existing buyer account lets each logged-in buyer see realistic statistics
// immediately. Newly registered buyers start with clean empty states.
// ---------------------------------------------------------------------------
import path from "node:path"
import { pathToFileURL } from "node:url"
import { MongoClient } from "mongodb"

import {
  ORDERS_COLLECTION,
  ORDER_PAYMENT_STATUS,
  ORDER_STATUS,
  PRODUCTS_COLLECTION,
  REVIEWS_COLLECTION,
  USERS_COLLECTION,
} from "../lib/buyer-constants.js"

const DB_NAME = "pixelmart"
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

// Nine orders => 12 purchased items (first table page has 5 rows, page two 4).
// `accessedHoursAgo` populates "Recently Accessed Downloads".
const orderSpecs = [
  {
    daysAgo: 2,
    items: [
      { slug: "modern-ui-kit", accessedHoursAgo: 2 },
      { slug: "business-presentation", accessedHoursAgo: 26 },
    ],
  },
  {
    daysAgo: 8,
    items: [{ slug: "3d-icon-set", accessedHoursAgo: 5 }],
  },
  {
    daysAgo: 14,
    items: [{ slug: "mobile-app-ui-kit" }],
  },
  {
    daysAgo: 21,
    items: [
      { slug: "nature-photo-pack", accessedHoursAgo: 51 },
      { slug: "vs-code-themes" },
    ],
  },
  {
    daysAgo: 30,
    items: [{ slug: "abstract-backgrounds", accessedHoursAgo: 144 }],
  },
  {
    daysAgo: 42,
    items: [{ slug: "saas-dashboard-kit" }],
  },
  {
    daysAgo: 55,
    items: [{ slug: "email-templates" }],
  },
  {
    daysAgo: 68,
    items: [
      { slug: "social-media-icons" },
      { slug: "resume-cv-template-pack" },
    ],
  },
  {
    daysAgo: 85,
    items: [{ slug: "dark-mode-ui-kit" }],
  },
]

const reviewSpecs = [
  {
    slug: "modern-ui-kit",
    rating: 5,
    comment:
      "Clean components, thoughtful spacing, and very easy to customise for client projects.",
    daysAgo: 1,
  },
  {
    slug: "mobile-app-ui-kit",
    rating: 4,
    comment:
      "Great mobile patterns and well-organized styles. It saved me a full day of setup.",
    daysAgo: 12,
  },
  {
    slug: "3d-icon-set",
    rating: 5,
    comment:
      "Perfect for my projects. The PNG exports stay crisp at every size I tried.",
    daysAgo: 6,
  },
]

const paymentMethods = [
  "Visa •••• 4242",
  "bKash",
  "PayPal",
  "Mastercard •••• 8801",
]

function effectivePrice(product) {
  const price = Number(product?.price)
  const regular = Number.isFinite(price) && price >= 0 ? price : 0
  const discount = Number(product?.discountPrice)
  if (
    product?.discountPrice != null &&
    Number.isFinite(discount) &&
    discount >= 0 &&
    discount < regular
  ) {
    return discount
  }
  return regular
}

function toOrderItem(product, accessedHoursAgo, now) {
  return {
    productId: product._id,
    productSlug: product.slug,
    name: product.name,
    category: product.category,
    thumbnail: product.thumbnail ?? null,
    sellerName: product.sellerName ?? "PixelMart Creator",
    fileType: product.fileType ?? "",
    regularPrice: Number(product.price) || 0,
    unitPrice: effectivePrice(product),
    quantity: 1,
    lastAccessedAt:
      typeof accessedHoursAgo === "number"
        ? new Date(now.getTime() - accessedHoursAgo * HOUR_MS)
        : null,
  }
}

async function seedBuyerData() {
  if (!process.env.MONGODB_URL) {
    throw new Error(
      "MONGODB_URL is missing. Run with: node --env-file=.env scripts/seed-buyer-data.js"
    )
  }

  const client = new MongoClient(process.env.MONGODB_URL, {
    serverSelectionTimeoutMS: 10000,
  })

  try {
    await client.connect()
    const db = client.db(DB_NAME)
    const users = db.collection(USERS_COLLECTION)
    const products = db.collection(PRODUCTS_COLLECTION)
    const orders = db.collection(ORDERS_COLLECTION)
    const reviews = db.collection(REVIEWS_COLLECTION)

    // Indexes used by the buyer dashboard queries + uniqueness rules.
    try {
      await orders.createIndexes([
        { key: { orderNumber: 1 }, name: "orderNumber_unique", unique: true },
        { key: { buyerId: 1, createdAt: -1 }, name: "buyer_createdAt" },
        {
          key: {
            buyerId: 1,
            paymentStatus: 1,
            orderStatus: 1,
            "items.productSlug": 1,
          },
          name: "buyer_status_items",
        },
      ])
      await reviews.createIndexes([
        {
          key: { userId: 1, productId: 1 },
          name: "user_product_unique",
          unique: true,
        },
        { key: { userId: 1, createdAt: -1 }, name: "user_createdAt" },
      ])
    } catch (error) {
      console.warn("Index creation warning:", error.message)
    }

    const buyerDocs = await users
      .find({ role: "buyer" })
      .sort({ createdAt: 1, _id: 1 })
      .toArray()

    if (buyerDocs.length === 0) {
      console.log(
        "No buyer accounts found — register a Buyer first, then run seed:buyer again."
      )
      return
    }

    // Load every product referenced by the seed specs (approved only).
    const allSlugs = [
      ...new Set([
        ...orderSpecs.flatMap((order) => order.items.map((item) => item.slug)),
        ...reviewSpecs.map((review) => review.slug),
      ]),
    ]
    const productDocs = await products
      .find({ slug: { $in: allSlugs }, status: "approved" })
      .toArray()
    const productBySlug = new Map(
      productDocs.map((product) => [product.slug, product])
    )

    const missingSlugs = allSlugs.filter((slug) => !productBySlug.has(slug))
    if (missingSlugs.length > 0) {
      throw new Error(
        `Missing approved products for seed: ${missingSlugs.join(
          ", "
        )}. Run seed:products first.`
      )
    }

    const now = new Date()
    let ordersUpserted = 0
    let reviewsInserted = 0
    let profilesUpdated = 0

    for (let buyerIndex = 0; buyerIndex < buyerDocs.length; buyerIndex++) {
      const buyer = buyerDocs[buyerIndex]
      const buyerId = buyer._id

      // Unique order number range per buyer (ORD-1247..ORD-1239, then
      // ORD-1147..ORD-1139, etc.) so the 9-order demo fits every account.
      const startNumber = 1247 - buyerIndex * 100

      const orderOps = orderSpecs.map((spec, orderIndex) => {
        const orderNumber = `ORD-${startNumber - orderIndex}`
        const createdAt = new Date(now.getTime() - spec.daysAgo * DAY_MS)
        const items = spec.items.map((item) =>
          toOrderItem(productBySlug.get(item.slug), item.accessedHoursAgo, now)
        )
        const totalAmount = items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0
        )
        const paymentMethod =
          paymentMethods[(buyerIndex + orderIndex) % paymentMethods.length]

        return {
          updateOne: {
            filter: { orderNumber },
            update: {
              $set: {
                orderNumber,
                buyerId,
                buyerName: buyer.name ?? "PixelMart Buyer",
                buyerEmail: buyer.email ?? "",
                items,
                subtotal: totalAmount,
                totalAmount,
                currency: "USD",
                paymentStatus: ORDER_PAYMENT_STATUS.PAID,
                orderStatus: ORDER_STATUS.COMPLETED,
                payment: {
                  method: paymentMethod,
                  transactionId: `TXN-${orderNumber.replace("ORD-", "")}-${String(
                    orderIndex + 1
                  ).padStart(3, "0")}`,
                  paidAt: new Date(createdAt.getTime() + 2 * 60 * 1000),
                  billingName: buyer.name ?? "PixelMart Buyer",
                  billingEmail: buyer.email ?? "",
                },
                createdAt,
                updatedAt: now,
              },
            },
            upsert: true,
          },
        }
      })

      const orderResult = await orders.bulkWrite(orderOps, { ordered: false })
      ordersUpserted += orderResult.upsertedCount + orderResult.matchedCount

      for (const reviewSpec of reviewSpecs) {
        const product = productBySlug.get(reviewSpec.slug)
        const reviewCreatedAt = new Date(
          now.getTime() - reviewSpec.daysAgo * DAY_MS
        )
        const result = await reviews.updateOne(
          { userId: buyerId, productId: product._id },
          {
            $setOnInsert: {
              userId: buyerId,
              productId: product._id,
              productSlug: product.slug,
              productName: product.name,
              productThumbnail: product.thumbnail ?? null,
              productCategory: product.category ?? "",
              rating: reviewSpec.rating,
              comment: reviewSpec.comment,
              createdAt: reviewCreatedAt,
              updatedAt: reviewCreatedAt,
            },
          },
          { upsert: true }
        )
        if (result.upsertedCount > 0) reviewsInserted += 1
      }

      // Demo profile defaults, only filled when the fields are empty so real
      // edits are never overwritten.
      const profileUpdates = {}
      if (!buyer.phone) profileUpdates.phone = "+880 1712 345678"
      if (!buyer.bio)
        profileUpdates.bio = "Digital creator and tech enthusiast."
      if (Object.keys(profileUpdates).length > 0) {
        await users.updateOne(
          { _id: buyerId },
          { $set: { ...profileUpdates, updatedAt: now } }
        )
        profilesUpdated += 1
      }
    }

    console.log(
      `Seeded buyer data for ${buyerDocs.length} buyer(s) in ${DB_NAME}: ${ordersUpserted} orders upserted, ${reviewsInserted} new reviews, ${profilesUpdated} profiles filled.`
    )
  } finally {
    await client.close().catch(() => {})
  }
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectRun) {
  seedBuyerData().catch((error) => {
    console.error("Buyer data seeding failed:", error.message)
    process.exitCode = 1
  })
}

export { seedBuyerData }
