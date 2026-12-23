"use client"

// Featured products grid. This is a client component because the wishlist
// heart toggles locally (no backend yet).
import { useState } from "react"
import { Heart, Star } from "lucide-react"
import { cn } from "cn"

import { featuredProducts } from "@/lib/home-data"
import { Button } from "@/components/ui/button"
import { SectionHeading } from "@/components/home/section-heading"

export function FeaturedProducts() {
  // Names of products the visitor has liked.
  const [liked, setLiked] = useState([])

  function toggleLike(name) {
    setLiked((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <SectionHeading
        title="Featured Products"
        subtitle="Handpicked premium digital products"
        action="View All"
        href="/explore"
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {featuredProducts.map((product) => {
          const ArtIcon = product.art.icon
          const isLiked = liked.includes(product.name)

          return (
            <article
              key={product.name}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5"
            >
              {/* Generated thumbnail: gradient + large product icon. */}
              <div
                className={cn(
                  "relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-linear-to-br",
                  product.art.gradient
                )}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-6 -right-6 size-20 rounded-full bg-white/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-8 -left-6 size-24 rounded-full bg-white/10"
                />
                <ArtIcon
                  className="size-12 text-white/90 drop-shadow-lg"
                  strokeWidth={1.5}
                />

                {/* Wishlist toggle */}
                <button
                  type="button"
                  aria-label={
                    isLiked
                      ? `Remove ${product.name} from wishlist`
                      : `Add ${product.name} to wishlist`
                  }
                  aria-pressed={isLiked}
                  onClick={() => toggleLike(product.name)}
                  className="absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-full text-white drop-shadow-md transition-transform hover:scale-110"
                >
                  <Heart
                    className={cn(
                      "size-5",
                      isLiked ? "fill-brand text-brand" : "fill-transparent"
                    )}
                    strokeWidth={2}
                  />
                </button>
              </div>

              {/* Product meta */}
              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {product.name}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {product.category}
                </p>

                <div className="mt-1.5 flex items-center gap-1 text-xs">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-foreground">
                    {product.rating}
                  </span>
                  <span className="text-muted-foreground">
                    ({product.reviews})
                  </span>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-foreground">
                      ${product.price}
                    </span>
                    <span className="text-xs text-muted-foreground line-through">
                      ${product.oldPrice}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="h-7 rounded-full bg-brand px-3 text-[11px] font-semibold text-brand-foreground hover:bg-brand/90"
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
