// ---------------------------------------------------------------------------
// Explore Products page — the public marketplace catalog (/explore).
//
// HOW IT WORKS (backend-driven catalog)
//   1. Next.js passes the URL query string as `searchParams` (a Promise in
//      Next.js 16, so it is awaited). Supported params: category, fileType,
//      minPrice, maxPrice, rating, sort and page — see lib/explore-params.js.
//   2. `listProducts(searchParams)` in lib/products.js runs the MongoDB
//      aggregation: it ALWAYS restricts results to status "approved", applies
//      the filters, sorts the matching products, counts them and skips/limits
//      the requested page (plus facet counts for the sidebar).
//   3. This server component renders the returned products, counts and
//      pagination. Filter/sort/pagination controls only change the URL, so
//      refreshing or sharing the link reproduces the exact same view.
//
// The same backend service also powers GET /api/products for public API use.
// Search (`q`) is intentionally not implemented yet — look for TODO(search).
// ---------------------------------------------------------------------------
import Link from "next/link"
import { PackageSearch, RotateCcw, TriangleAlert } from "lucide-react"
import { cn } from "cn"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ExploreHero } from "@/components/explore/explore-hero"
import { ProductCard } from "@/components/explore/product-card"
import { ProductFilters } from "@/components/explore/product-filters"
import { ExploreControls } from "@/components/explore/explore-controls"
import { ActiveFilterChips } from "@/components/explore/active-filter-chips"
import { ExplorePagination } from "@/components/explore/explore-pagination"
import { buttonVariants } from "@/components/ui/button"
import {
  buildExploreHref,
  countActiveFilters,
  parseExploreParams,
  serializeExploreParams,
} from "@/lib/explore-params"
import { listProducts } from "@/lib/products"
import { PRODUCTS_PAGE_SIZE } from "@/lib/product-constants"

// The catalog is read from MongoDB on every request so newly approved
// products (or price/status changes) show up immediately.
export const dynamic = "force-dynamic"

export const metadata = {
  title: "Explore Products — PixelMart",
  description:
    "Browse premium digital products from talented creators worldwide. Filter by category, price, rating and file type.",
}

const FALLBACK_FACETS = { categories: [], fileTypes: [], ratings: [] }

export default async function ExplorePage({ searchParams }) {
  // Next.js 16: `searchParams` is async and must be awaited.
  const resolvedSearchParams = (await searchParams) ?? {}

  // Ask the backend for the products, filters, facets and pagination.
  let result = null
  let loadError = null
  try {
    result = await listProducts(resolvedSearchParams)
  } catch (error) {
    // Database unreachable / misconfigured: keep the page usable and show a
    // friendly error state instead of crashing the whole route.
    console.error("Explore page: failed to load products:", error)
    loadError = "We couldn't load the product catalog right now."
  }

  // When the backend fails we still parse the URL so the filter panel and
  // toolbar reflect what was requested.
  const filters = result?.filters ?? parseExploreParams(resolvedSearchParams)
  const facets = result?.facets ?? FALLBACK_FACETS
  const products = result?.products ?? []
  const pagination = result?.pagination ?? {
    page: 1,
    pageSize: PRODUCTS_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    from: 0,
    to: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  }

  // Unique key for the applied filters. Filter panels are keyed by this so
  // their local "draft" state resets whenever the URL filters change.
  const filterKey = serializeExploreParams(filters).toString()
  const hasActiveFilters = countActiveFilters(filters) > 0
  const clearFiltersHref = buildExploreHref({ sort: filters.sort })

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Short light banner above the catalog */}
        <ExploreHero />

        {/* Catalog: sidebar filters + results grid */}
        <section
          aria-labelledby="explore-results-heading"
          className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-7 xl:gap-8">
            {/* ---------------- Desktop filter sidebar ------------------- */}
            <aside
              aria-label="Product filters"
              className="hidden w-60 shrink-0 lg:block xl:w-[264px]"
            >
              <div className="sticky top-24 rounded-2xl border border-border bg-card p-4 shadow-sm shadow-ink/[0.03]">
                <ProductFilters
                  key={`sidebar-${filterKey}`}
                  idPrefix="sidebar"
                  filters={filters}
                  facets={facets}
                />
              </div>
            </aside>

            {/* ---------------- Results column --------------------------- */}
            <div id="explore-results" className="min-w-0 flex-1 scroll-mt-24">
              <h2 id="explore-results-heading" className="sr-only">
                Explore products
              </h2>

              {/* Result count + sort dropdown + mobile filter sheet trigger */}
              <ExploreControls
                filters={filters}
                facets={facets}
                pagination={pagination}
                filterKey={filterKey}
              />

              {/* Chips for active filters (each removes one filter via URL) */}
              <ActiveFilterChips filters={filters} />

              {loadError ? (
                <ErrorState message={loadError} />
              ) : products.length === 0 ? (
                <EmptyState
                  hasActiveFilters={hasActiveFilters}
                  resetHref={clearFiltersHref}
                />
              ) : (
                <>
                  {/* Product grid: cards share a fixed 4:3 thumbnail ratio and
                      equal heights so rows line up at every breakpoint. */}
                  <div className="mt-5 grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 xl:gap-5">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Server-driven pagination links */}
                  <ExplorePagination
                    filters={filters}
                    pagination={pagination}
                  />
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

// Shown when filters match no approved products.
function EmptyState({ hasActiveFilters, resetHref }) {
  return (
    <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
        <PackageSearch className="size-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-foreground">
        No products found
      </h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {hasActiveFilters
          ? "No approved products match the selected filters. Try removing a filter or widening your price range."
          : "There are no approved products in the catalog yet. Please check back soon."}
      </p>
      {hasActiveFilters && (
        <Link
          href={resetHref}
          className={cn(
            buttonVariants(),
            "mt-5 h-9 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
          )}
        >
          <RotateCcw className="size-3.5" />
          Clear all filters
        </Link>
      )}
    </div>
  )
}

// Shown when the database query fails (e.g. network outage).
function ErrorState({ message }) {
  return (
    <div
      role="alert"
      className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-16 text-center"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-foreground">
        Catalog temporarily unavailable
      </h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {message} Please try again in a moment.
      </p>
      {/* Plain anchor = full reload, which re-runs the server query. */}
      <a
        href="/explore"
        className={cn(
          buttonVariants(),
          "mt-5 h-9 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
        )}
      >
        <RotateCcw className="size-3.5" />
        Try again
      </a>
    </div>
  )
}
