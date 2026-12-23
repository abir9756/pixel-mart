"use client"

// ---------------------------------------------------------------------------
// Explore product card.
//
// Every card shows: fixed 4:3 thumbnail, product name, category, average
// rating + review count, current price (sale price when a discount exists) with
// the regular price struck through, seller avatar/name, and a "View Details"
// button. Cards are stretched to equal height by the grid and the name is
// clamped to two lines so rows stay visually aligned.
//
// Client component only because the wishlist heart toggles locally (there is
// no wishlist backend yet).
// ---------------------------------------------------------------------------
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Heart, Star } from "lucide-react"
import { cn } from "cn"

// 12500 -> "12.5k", 842 -> "842". Matches the compact review counts in the design.
function formatReviewCount(count) {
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

// 24 -> "24", 24.5 -> "24.50"
function formatPrice(amount) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "0"
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

// "Alex Rivera" -> "AR", "Tech Studio" -> "TS", "Madonna" -> "M"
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

export function ProductCard({ product }) {
  const [isLiked, setIsLiked] = useState(false)

  // The backend already computed `currentPrice` (discountPrice when it is a
  // valid lower price, otherwise price) and `discountPrice` (null if none).
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0

  const detailHref = `/products/${product.slug}`
  const sellerInitials = getInitials(product.sellerName)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm shadow-ink/[0.03] transition-all duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/10">
      {/* Thumbnail: fixed 4:3 aspect ratio keeps every card the same size. */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={`${product.name} preview`}
            fill
            unoptimized
            sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, (min-width: 440px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-linear-to-br from-ink to-ink/70 text-xs font-semibold text-white/70">
            {product.category || "Digital product"}
          </div>
        )}

        {/* Discount badge */}
        {hasDiscount && discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-brand-foreground shadow-sm">
            -{discountPercent}%
          </span>
        )}

        {/* File type chip */}
        {product.fileType && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            {product.fileType}
          </span>
        )}

        {/* Wishlist heart */}
        <button
          type="button"
          aria-label={
            isLiked
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isLiked}
          onClick={() => setIsLiked((liked) => !liked)}
          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-brand/40 focus-visible:outline-none"
        >
          <Heart
            className={cn(
              "size-4 transition-colors",
              isLiked ? "fill-brand text-brand" : "fill-transparent text-ink/70"
            )}
          />
        </button>
      </div>

      {/* Product details */}
      <div className="flex flex-1 flex-col p-3.5">
        <h3
          title={product.name}
          className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-foreground"
        >
          {product.name}
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {product.category}
        </p>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1 text-xs">
          <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-foreground">
            {Number(product.rating || 0).toFixed(1)}
          </span>
          <span className="truncate text-muted-foreground">
            ({formatReviewCount(product.reviewCount)})
          </span>
        </div>

        {/* Price: current (sale) price + struck-through regular price */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-base font-extrabold tracking-tight text-foreground">
            ${formatPrice(product.currentPrice)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              ${formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Seller */}
        <div className="mt-3 flex items-center gap-2 border-t border-border/70 pt-3">
          {product.sellerAvatar ? (
            <Image
              src={product.sellerAvatar}
              alt=""
              width={24}
              height={24}
              unoptimized
              className="size-6 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-full bg-linear-to-br from-ink to-ink/70 text-[9px] font-bold text-white"
            >
              {sellerInitials}
            </span>
          )}
          <span
            title={product.sellerName}
            className="min-w-0 flex-1 truncate text-xs font-medium text-muted-foreground"
          >
            {product.sellerName}
          </span>
        </div>

        {/* View Details */}
        <Link
          href={detailHref}
          className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"
        >
          View Details
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </article>
  )
}
