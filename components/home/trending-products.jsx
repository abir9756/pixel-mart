// Trending products: a compact horizontal card with a gradient thumbnail,
// price and rating. The flame icon marks the section as "hot".
import Link from "next/link"
import { Flame, Star } from "lucide-react"
import { cn } from "cn"

import { trendingProducts } from "@/lib/home-data"
import { SectionHeading } from "@/components/home/section-heading"

export function TrendingProducts() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <SectionHeading
        icon={<Flame className="size-5 fill-brand text-brand" />}
        title="Trending Products"
        subtitle="Most popular items this month"
        action="View All"
        href="/explore"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {trendingProducts.map((product) => {
          const ArtIcon = product.art.icon

          return (
            <Link
              key={product.name}
              href="/explore"
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-ink/5"
            >
              {/* Gradient thumbnail */}
              <span
                className={cn(
                  "grid size-16 shrink-0 place-items-center rounded-xl bg-linear-to-br",
                  product.art.gradient
                )}
              >
                <ArtIcon className="size-7 text-white/90" strokeWidth={1.5} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {product.name}
                </span>
                <span className="mt-0.5 block text-sm font-extrabold text-foreground">
                  ${product.price}
                </span>
              </span>

              {/* Rating */}
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {product.rating}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
