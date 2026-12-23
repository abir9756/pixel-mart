// ---------------------------------------------------------------------------
// Product details page (/products/[slug]).
//
// Linked from every "View Details" button on /explore. The product is loaded
// through `getProductBySlug()`, which only returns APPROVED products — a
// pending/rejected product (or an unknown slug) renders the 404 page, so the
// public visibility rule is enforced here too, not just in the catalog.
// ---------------------------------------------------------------------------
import { cache } from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Layers,
  RotateCcw,
  ShieldCheck,
  Star,
  TrendingUp,
  TriangleAlert,
} from "lucide-react"
import { cn } from "cn"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ProductActions } from "@/components/products/product-actions"
import { buttonVariants } from "@/components/ui/button"
import { getProductBySlug } from "@/lib/products"

// Always read fresh product data from MongoDB (prices/status can change).
export const dynamic = "force-dynamic"

// React `cache` dedupes the lookup between generateMetadata() and the page
// during the same request, so only one MongoDB query runs.
const getProduct = cache(getProductBySlug)

function formatCount(count) {
  const value = Number(count)
  if (!Number.isFinite(value) || value <= 0) return "0"
  if (value < 1000) return String(Math.round(value))
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(value)
    .toLowerCase()
}

function formatPrice(amount) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "0"
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function formatDate(value) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

function getInitials(name) {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return "PM"
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}

export async function generateMetadata({ params }) {
  // Next.js 16: `params` is async and must be awaited.
  const { slug } = await params

  let product = null
  try {
    product = await getProduct(slug)
  } catch {
    product = null
  }

  if (!product) {
    return { title: "Product not found — PixelMart" }
  }

  return {
    title: `${product.name} — PixelMart`,
    description: `Buy ${product.name} — a premium ${product.category} product by ${product.sellerName} on PixelMart.`,
  }
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params

  let product = null
  let loadError = null
  try {
    product = await getProduct(slug)
  } catch (error) {
    console.error("Product details page: failed to load product:", error)
    loadError = "We couldn't load this product right now."
  }

  // Unknown slug or a non-approved product -> 404.
  if (!loadError && !product) {
    notFound()
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {loadError ? (
            <div
              role="alert"
              className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-14 text-center"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
                <TriangleAlert className="size-7" />
              </span>
              <h1 className="mt-4 text-lg font-bold text-foreground">
                Product temporarily unavailable
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {loadError} Please try again in a moment.
              </p>
              <a
                href={`/products/${encodeURIComponent(slug)}`}
                className={cn(
                  buttonVariants(),
                  "mt-5 h-9 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
                )}
              >
                <RotateCcw className="size-3.5" />
                Try again
              </a>
            </div>
          ) : (
            <ProductDetails product={product} />
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

function ProductDetails({ product }) {
  const rating = Number(product.rating || 0)
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0
  const sellerInitials = getInitials(product.sellerName)

  const description =
    product.description ||
    `${product.name} is a premium digital product in the ${product.category} category, created by ${product.sellerName}. It is delivered as a ready-to-use ${product.fileType} file and backed by a ${rating.toFixed(
      1
    )}-star average rating from the PixelMart community.`

  return (
    <>
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-sm"
      >
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-3.5" />
          Explore Products
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/explore?category=${encodeURIComponent(product.category)}`}
          className="transition-colors hover:text-brand"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-muted-foreground">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        {/* Product artwork (same 4:3 ratio as the catalog cards) */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-ink/[0.03] lg:sticky lg:top-24 lg:self-start">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={`${product.name} preview`}
              fill
              unoptimized
              priority
              sizes="(min-width: 1024px) 660px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-linear-to-br from-ink to-ink/70 text-sm font-semibold text-white/70">
              {product.category || "Digital product"}
            </div>
          )}

          {hasDiscount && discountPercent > 0 && (
            <span className="absolute top-4 left-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-foreground shadow-sm">
              -{discountPercent}%
            </span>
          )}

          {product.fileType && (
            <span className="absolute bottom-4 left-4 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {product.fileType} file
            </span>
          )}
        </div>

        {/* Product information */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand">
              {product.category}
            </span>
            <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {product.fileType} file
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" />
              Approved
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {product.name}
          </h1>

          {/* Rating + sales */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground">
                {rating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                ({formatCount(product.reviewCount)} reviews)
              </span>
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <TrendingUp className="size-4 text-brand" />
              <span>
                <span className="font-semibold text-foreground">
                  {formatCount(product.salesCount)}
                </span>{" "}
                sales
              </span>
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-border bg-muted/40 px-4 py-3.5">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              ${formatPrice(product.currentPrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-muted-foreground line-through">
                  ${formatPrice(product.price)}
                </span>
                <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          {/* Seller */}
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5">
            {product.sellerAvatar ? (
              <Image
                src={product.sellerAvatar}
                alt=""
                width={40}
                height={40}
                unoptimized
                className="size-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-ink to-ink/70 text-xs font-bold text-white"
              >
                {sellerInitials}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Created by</p>
              <p className="truncate text-sm font-semibold text-foreground">
                {product.sellerName}
              </p>
            </div>
            <Link
              href={`/explore?category=${encodeURIComponent(product.category)}`}
              className="ml-auto shrink-0 text-xs font-semibold text-brand transition-colors hover:text-brand/80"
            >
              More like this
            </Link>
          </div>

          {/* Quick facts */}
          <dl className="mt-5 grid grid-cols-2 gap-3">
            <MetaItem
              icon={<FileText className="size-4" />}
              label="File type"
              value={product.fileType || "—"}
            />
            <MetaItem
              icon={<Layers className="size-4" />}
              label="Category"
              value={product.category || "—"}
            />
            <MetaItem
              icon={<TrendingUp className="size-4" />}
              label="Sales"
              value={formatCount(product.salesCount)}
            />
            <MetaItem
              icon={<CalendarDays className="size-4" />}
              label="Added"
              value={formatDate(product.createdAt)}
            />
          </dl>

          <ProductActions productName={product.name} />
        </div>
      </div>
    </>
  )
}

function MetaItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-semibold text-foreground">
          {value}
        </dd>
      </div>
    </div>
  )
}
