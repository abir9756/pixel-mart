// ---------------------------------------------------------------------------
// Seed the public catalog with demo products.
//
// Run with:
//   npm.cmd run seed:products
//
// The script is idempotent: each product is upserted by its unique `slug`, so
// running it again refreshes the same demo records instead of duplicating them.
//
// It inserts 30 APPROVED products (enough to exercise pagination, filters,
// sorting) plus 3 pending/rejected products that must NEVER appear publicly.
//
// Each item's `thumb` field is only used by the thumbnail generator to build
// the local files in public/images/products/<slug>.jpg; it is not stored in
// MongoDB.
// ---------------------------------------------------------------------------
import path from "node:path"
import { pathToFileURL } from "node:url"
import { MongoClient } from "mongodb"

import {
  PRODUCTS_COLLECTION,
  PRODUCT_STATUS,
} from "../lib/product-constants.js"

const DB_NAME = "pixelmart"

// Small helper to keep the seed list readable.
function product({
  slug,
  name,
  category,
  price,
  discountPrice = null,
  sellerName,
  rating,
  reviewCount,
  fileType,
  salesCount,
  status = PRODUCT_STATUS.APPROVED,
  createdAt,
  thumb,
}) {
  return {
    slug,
    name,
    category,
    price,
    discountPrice,
    sellerName,
    rating,
    reviewCount,
    fileType,
    salesCount,
    status,
    createdAt,
    thumb,
  }
}

export const seedProducts = [
  // ------------------------------- UI Kits (6) -------------------------------
  product({
    slug: "modern-ui-kit",
    name: "Modern UI Kit",
    category: "UI Kits",
    price: 40,
    discountPrice: 24,
    sellerName: "Alex Rivera",
    rating: 4.8,
    reviewCount: 12500,
    fileType: "FIG",
    salesCount: 990,
    createdAt: "2026-12-18T09:00:00.000Z",
    thumb: { style: "ui", from: "#4f46e5", to: "#c026d3", accent: "#fbbf24" },
  }),
  product({
    slug: "mobile-app-ui-kit",
    name: "Mobile App UI Kit",
    category: "UI Kits",
    price: 34,
    discountPrice: 22,
    sellerName: "Jessica Taylor",
    rating: 4.7,
    reviewCount: 7300,
    fileType: "FIG",
    salesCount: 860,
    createdAt: "2026-12-12T09:00:00.000Z",
    thumb: { style: "ui", from: "#0ea5e9", to: "#4338ca", accent: "#f472b6" },
  }),
  product({
    slug: "saas-dashboard-kit",
    name: "SaaS Dashboard Kit",
    category: "UI Kits",
    price: 49,
    discountPrice: 36,
    sellerName: "Tech Studio",
    rating: 4.6,
    reviewCount: 4800,
    fileType: "PSD",
    salesCount: 540,
    createdAt: "2026-11-30T09:00:00.000Z",
    thumb: { style: "ui", from: "#0f172a", to: "#1d4ed8", accent: "#22d3ee" },
  }),
  product({
    slug: "ecommerce-ui-kit",
    name: "E-commerce UI Kit",
    category: "UI Kits",
    price: 29,
    sellerName: "Alex Rivera",
    rating: 4.5,
    reviewCount: 3100,
    fileType: "FIG",
    salesCount: 420,
    createdAt: "2026-11-25T09:00:00.000Z",
    thumb: { style: "ui", from: "#f97316", to: "#db2777", accent: "#fde68a" },
  }),
  product({
    slug: "dark-mode-ui-kit",
    name: "Dark Mode UI Kit",
    category: "UI Kits",
    price: 44,
    discountPrice: 30,
    sellerName: "Nova Design",
    rating: 4.7,
    reviewCount: 6200,
    fileType: "PSD",
    salesCount: 770,
    createdAt: "2026-12-05T09:00:00.000Z",
    thumb: { style: "ui", from: "#111827", to: "#6d28d9", accent: "#a3e635" },
  }),
  product({
    slug: "dashboard-charts-kit",
    name: "Dashboard Charts Kit",
    category: "UI Kits",
    price: 38,
    discountPrice: 26,
    sellerName: "Tech Studio",
    rating: 4.4,
    reviewCount: 2400,
    fileType: "AI",
    salesCount: 310,
    createdAt: "2026-11-18T09:00:00.000Z",
    thumb: { style: "ui", from: "#0d9488", to: "#0f766e", accent: "#facc15" },
  }),

  // ---------------------- Graphics & Illustrations (5) -----------------------
  product({
    slug: "abstract-backgrounds",
    name: "Abstract Backgrounds",
    category: "Graphics & Illustrations",
    price: 20,
    discountPrice: 10,
    sellerName: "Emma Wilson",
    rating: 3.8,
    reviewCount: 7600,
    fileType: "PNG",
    salesCount: 910,
    createdAt: "2026-12-15T09:00:00.000Z",
    thumb: {
      style: "graphics",
      from: "#7c3aed",
      to: "#f472b6",
      accent: "#fde68a",
    },
  }),
  product({
    slug: "isometric-city-pack",
    name: "Isometric City Pack",
    category: "Graphics & Illustrations",
    price: 32,
    discountPrice: 19,
    sellerName: "Tom Wilson",
    rating: 4.8,
    reviewCount: 5100,
    fileType: "AI",
    salesCount: 640,
    createdAt: "2026-12-08T09:00:00.000Z",
    thumb: {
      style: "graphics",
      from: "#f59e0b",
      to: "#ef4444",
      accent: "#fef3c7",
    },
  }),
  product({
    slug: "gradient-mesh-bundle",
    name: "Gradient Mesh Bundle",
    category: "Graphics & Illustrations",
    price: 26,
    discountPrice: 15,
    sellerName: "Emma Wilson",
    rating: 4.6,
    reviewCount: 3900,
    fileType: "PNG",
    salesCount: 520,
    createdAt: "2026-11-28T09:00:00.000Z",
    thumb: {
      style: "graphics",
      from: "#06b6d4",
      to: "#3b82f6",
      accent: "#c4b5fd",
    },
  }),
  product({
    slug: "vector-pattern-library",
    name: "Vector Pattern Library",
    category: "Graphics & Illustrations",
    price: 28,
    sellerName: "Lisa Brown",
    rating: 2.7,
    reviewCount: 1900,
    fileType: "AI",
    salesCount: 240,
    createdAt: "2026-11-20T09:00:00.000Z",
    thumb: {
      style: "graphics",
      from: "#0f766e",
      to: "#84cc16",
      accent: "#fef08a",
    },
  }),
  product({
    slug: "hand-drawn-doodle-set",
    name: "Hand-Drawn Doodle Set",
    category: "Graphics & Illustrations",
    price: 18,
    discountPrice: 9,
    sellerName: "Anna Davis",
    rating: 3.6,
    reviewCount: 2700,
    fileType: "PSD",
    salesCount: 380,
    createdAt: "2026-12-01T09:00:00.000Z",
    thumb: {
      style: "graphics",
      from: "#fb7185",
      to: "#f97316",
      accent: "#fef3c7",
    },
  }),

  // ------------------------------ Templates (5) ------------------------------
  product({
    slug: "business-presentation",
    name: "Business Presentation",
    category: "Templates",
    price: 24,
    discountPrice: 16,
    sellerName: "Kevin Smith",
    rating: 4.8,
    reviewCount: 9200,
    fileType: "PSD",
    salesCount: 960,
    createdAt: "2026-12-19T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#1d4ed8",
      to: "#0ea5e9",
      accent: "#fbbf24",
    },
  }),
  product({
    slug: "portfolio-website-template",
    name: "Portfolio Website Template",
    category: "Templates",
    price: 39,
    discountPrice: 27,
    sellerName: "Tech Studio",
    rating: 4.7,
    reviewCount: 4300,
    fileType: "FIG",
    salesCount: 560,
    createdAt: "2026-12-10T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#111827",
      to: "#334155",
      accent: "#f97316",
    },
  }),
  product({
    slug: "email-templates",
    name: "Email Templates",
    category: "Templates",
    price: 18,
    discountPrice: 12,
    sellerName: "Emma Wilson",
    rating: 4.6,
    reviewCount: 6400,
    fileType: "FIG",
    salesCount: 720,
    createdAt: "2026-11-29T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#38bdf8",
      to: "#2563eb",
      accent: "#ffffff",
    },
  }),
  product({
    slug: "resume-cv-template-pack",
    name: "Resume CV Template Pack",
    category: "Templates",
    price: 16,
    discountPrice: 8,
    sellerName: "Lisa Brown",
    rating: 4.7,
    reviewCount: 5500,
    fileType: "AI",
    salesCount: 690,
    createdAt: "2026-12-03T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#059669",
      to: "#0d9488",
      accent: "#fde68a",
    },
  }),
  product({
    slug: "pitch-deck-template",
    name: "Pitch Deck Template",
    category: "Templates",
    price: 28,
    discountPrice: 18,
    sellerName: "Kevin Smith",
    rating: 4.5,
    reviewCount: 3300,
    fileType: "PSD",
    salesCount: 410,
    createdAt: "2026-11-22T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#7c3aed",
      to: "#4f46e5",
      accent: "#f472b6",
    },
  }),

  // -------------------------------- Icons (5) --------------------------------
  product({
    slug: "3d-icon-set",
    name: "3D Icon Set",
    category: "Icons",
    price: 24,
    discountPrice: 14,
    sellerName: "Sarah Chen",
    rating: 4.7,
    reviewCount: 8600,
    fileType: "PNG",
    salesCount: 940,
    createdAt: "2026-12-16T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#f472b6",
      to: "#f59e0b",
      accent: "#ffffff",
    },
  }),
  product({
    slug: "social-media-icons",
    name: "Social Media Icons",
    category: "Icons",
    price: 12,
    discountPrice: 6,
    sellerName: "Lisa Brown",
    rating: 4.7,
    reviewCount: 5900,
    fileType: "PNG",
    salesCount: 830,
    createdAt: "2026-12-07T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#3b82f6",
      to: "#06b6d4",
      accent: "#ffffff",
    },
  }),
  product({
    slug: "line-icon-mega-pack",
    name: "Line Icon Mega Pack",
    category: "Icons",
    price: 22,
    discountPrice: 12,
    sellerName: "Tom Wilson",
    rating: 4.6,
    reviewCount: 4700,
    fileType: "FIG",
    salesCount: 600,
    createdAt: "2026-11-26T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#0f172a",
      to: "#475569",
      accent: "#38bdf8",
    },
  }),
  product({
    slug: "animated-icon-pack",
    name: "Animated Icon Pack",
    category: "Icons",
    price: 36,
    discountPrice: 24,
    sellerName: "Tech Studio",
    rating: 4.8,
    reviewCount: 3800,
    fileType: "ZIP",
    salesCount: 500,
    createdAt: "2026-12-14T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#8b5cf6",
      to: "#ec4899",
      accent: "#ffffff",
    },
  }),
  product({
    slug: "weather-icon-set",
    name: "Weather Icon Set",
    category: "Icons",
    price: 10,
    sellerName: "Anna Davis",
    rating: 1.8,
    reviewCount: 1400,
    fileType: "PNG",
    salesCount: 210,
    createdAt: "2026-11-15T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#38bdf8",
      to: "#818cf8",
      accent: "#ffffff",
    },
  }),

  // -------------------------------- Photos (4) -------------------------------
  product({
    slug: "nature-photo-pack",
    name: "Nature Photo Pack",
    category: "Photos",
    price: 32,
    discountPrice: 16,
    sellerName: "David Kim",
    rating: 4.9,
    reviewCount: 15300,
    fileType: "ZIP",
    salesCount: 1200,
    createdAt: "2026-12-11T09:00:00.000Z",
    thumb: {
      style: "photos",
      from: "#38bdf8",
      to: "#0f766e",
      accent: "#fde68a",
    },
  }),
  product({
    slug: "urban-street-photography",
    name: "Urban Street Photography",
    category: "Photos",
    price: 26,
    discountPrice: 13,
    sellerName: "David Kim",
    rating: 4.6,
    reviewCount: 4200,
    fileType: "JPG",
    salesCount: 480,
    createdAt: "2026-12-09T09:00:00.000Z",
    thumb: {
      style: "photos",
      from: "#f59e0b",
      to: "#7c2d12",
      accent: "#fef3c7",
    },
  }),
  product({
    slug: "studio-product-mockups",
    name: "Studio Product Mockups",
    category: "Photos",
    price: 30,
    discountPrice: 20,
    sellerName: "Sarah Chen",
    rating: 4.7,
    reviewCount: 5100,
    fileType: "PSD",
    salesCount: 610,
    createdAt: "2026-12-04T09:00:00.000Z",
    thumb: {
      style: "photos",
      from: "#e2e8f0",
      to: "#94a3b8",
      accent: "#f97316",
    },
  }),
  product({
    slug: "aerial-drone-stills",
    name: "Aerial Drone Stills",
    category: "Photos",
    price: 28,
    sellerName: "David Kim",
    rating: 4.4,
    reviewCount: 2100,
    fileType: "JPG",
    salesCount: 260,
    createdAt: "2026-11-17T09:00:00.000Z",
    thumb: {
      style: "photos",
      from: "#0ea5e9",
      to: "#1e3a8a",
      accent: "#e0f2fe",
    },
  }),

  // ------------------------------ 3D Assets (3) ------------------------------
  product({
    slug: "3d-character-bundle",
    name: "3D Character Bundle",
    category: "3D Assets",
    price: 58,
    discountPrice: 42,
    sellerName: "Tom Wilson",
    rating: 4.8,
    reviewCount: 3400,
    fileType: "ZIP",
    salesCount: 470,
    createdAt: "2026-12-13T09:00:00.000Z",
    thumb: { style: "3d", from: "#a855f7", to: "#f43f5e", accent: "#fde68a" },
  }),
  product({
    slug: "isometric-3d-room-kit",
    name: "Isometric 3D Room Kit",
    category: "3D Assets",
    price: 46,
    discountPrice: 34,
    sellerName: "Sarah Chen",
    rating: 4.6,
    reviewCount: 2600,
    fileType: "ZIP",
    salesCount: 350,
    createdAt: "2026-12-02T09:00:00.000Z",
    thumb: { style: "3d", from: "#06b6d4", to: "#6366f1", accent: "#fef08a" },
  }),
  product({
    slug: "3d-abstract-shapes",
    name: "3D Abstract Shapes",
    category: "3D Assets",
    price: 30,
    discountPrice: 18,
    sellerName: "Nova Design",
    rating: 4.5,
    reviewCount: 2900,
    fileType: "PNG",
    salesCount: 390,
    createdAt: "2026-11-24T09:00:00.000Z",
    thumb: { style: "3d", from: "#f97316", to: "#e11d48", accent: "#fde68a" },
  }),

  // ----------------------------- Music & Audio (1) ---------------------------
  product({
    slug: "sound-effects-library",
    name: "Sound Effects Library",
    category: "Music & Audio",
    price: 20,
    discountPrice: 12,
    sellerName: "David Kim",
    rating: 4.7,
    reviewCount: 5600,
    fileType: "ZIP",
    salesCount: 710,
    createdAt: "2026-12-06T09:00:00.000Z",
    thumb: {
      style: "audio",
      from: "#312e81",
      to: "#6d28d9",
      accent: "#f472b6",
    },
  }),

  // ---------------------------- Code & Themes (1) ----------------------------
  product({
    slug: "vs-code-themes",
    name: "VS Code Themes",
    category: "Code & Themes",
    price: 16,
    discountPrice: 10,
    sellerName: "Tech Studio",
    rating: 4.8,
    reviewCount: 10200,
    fileType: "ZIP",
    salesCount: 930,
    createdAt: "2026-12-17T09:00:00.000Z",
    thumb: { style: "code", from: "#0f172a", to: "#1e293b", accent: "#38bdf8" },
  }),

  // ---------------------------------------------------------------------------
  // NON-APPROVED fixtures. These exist only to prove the public catalog never
  // returns pending/rejected products. Their dates are the newest of all, so
  // "Recently Added" would expose them immediately if the filter were missing.
  // ---------------------------------------------------------------------------
  product({
    slug: "pending-ui-kit-pro",
    name: "UI Kit Pro (Pending Review)",
    category: "UI Kits",
    price: 50,
    discountPrice: 30,
    sellerName: "Alex Rivera",
    rating: 4.9,
    reviewCount: 0,
    fileType: "FIG",
    salesCount: 0,
    status: PRODUCT_STATUS.PENDING,
    createdAt: "2026-12-20T09:00:00.000Z",
    thumb: { style: "ui", from: "#64748b", to: "#334155", accent: "#94a3b8" },
  }),
  product({
    slug: "rejected-icon-pack",
    name: "Rejected Icon Pack",
    category: "Icons",
    price: 25,
    discountPrice: 15,
    sellerName: "Tom Wilson",
    rating: 4.1,
    reviewCount: 5,
    fileType: "PNG",
    salesCount: 0,
    status: PRODUCT_STATUS.REJECTED,
    createdAt: "2026-12-21T09:00:00.000Z",
    thumb: {
      style: "icons",
      from: "#64748b",
      to: "#334155",
      accent: "#cbd5e1",
    },
  }),
  product({
    slug: "pending-template-draft",
    name: "Pending Template Draft",
    category: "Templates",
    price: 22,
    discountPrice: 14,
    sellerName: "Emma Wilson",
    rating: 4.8,
    reviewCount: 0,
    fileType: "FIG",
    salesCount: 0,
    status: PRODUCT_STATUS.PENDING,
    createdAt: "2026-12-22T09:00:00.000Z",
    thumb: {
      style: "template",
      from: "#64748b",
      to: "#334155",
      accent: "#cbd5e1",
    },
  }),
]

// Documents written to MongoDB: everything except the generator-only `thumb`.
function toProductDocument(item, now) {
  const { thumb, createdAt, ...fields } = item
  return {
    ...fields,
    thumbnail: `/images/products/${item.slug}.jpg`,
    createdAt: new Date(createdAt),
    updatedAt: now,
  }
}

async function seedProductsIntoDatabase() {
  if (!process.env.MONGODB_URL) {
    throw new Error(
      "MONGODB_URL is missing. Run with: node --env-file=.env scripts/seed-products.js"
    )
  }

  const client = new MongoClient(process.env.MONGODB_URL, {
    serverSelectionTimeoutMS: 10000,
  })

  try {
    await client.connect()
    const collection = client.db(DB_NAME).collection(PRODUCTS_COLLECTION)

    // Indexes for the filters/sorts used by lib/products.js.
    try {
      await collection.createIndexes([
        { key: { status: 1 }, name: "status_1" },
        { key: { status: 1, category: 1 }, name: "status_category" },
        { key: { status: 1, fileType: 1 }, name: "status_fileType" },
        { key: { status: 1, rating: 1 }, name: "status_rating" },
        { key: { status: 1, salesCount: -1 }, name: "status_salesCount" },
        { key: { status: 1, createdAt: -1 }, name: "status_createdAt" },
        {
          key: { slug: 1 },
          name: "slug_unique",
          unique: true,
          partialFilterExpression: { slug: { $type: "string" } },
        },
      ])
    } catch (error) {
      console.warn("Index creation warning:", error.message)
    }

    const now = new Date()
    const operations = seedProducts.map((item) => ({
      updateOne: {
        filter: { slug: item.slug },
        update: { $set: toProductDocument(item, now) },
        upsert: true,
      },
    }))

    const result = await collection.bulkWrite(operations, { ordered: false })
    const approvedCount = seedProducts.filter(
      (item) => item.status === PRODUCT_STATUS.APPROVED
    ).length

    console.log(
      `Seeded ${seedProducts.length} products (${approvedCount} approved, ${
        seedProducts.length - approvedCount
      } pending/rejected) in ${DB_NAME}.${PRODUCTS_COLLECTION}.`
    )
    console.log(
      `Inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, matched: ${result.matchedCount}`
    )
  } finally {
    await client.close().catch(() => {})
  }
}

// Only run when executed directly (not when imported by the thumbnail script).
const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectRun) {
  seedProductsIntoDatabase().catch((error) => {
    console.error("Seeding failed:", error.message)
    process.exitCode = 1
  })
}
