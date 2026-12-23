// ---------------------------------------------------------------------------
// Explore pagination (server component).
//
// Each page number is a plain <Link> to /explore with the same filter + sort
// query parameters plus `?page=N` (and #explore-results so the browser scrolls
// back to the results instead of the hero). The backend clamps out-of-range
// pages, skips/limits the MongoDB results and returns the current page.
// ---------------------------------------------------------------------------
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"

import { buildExploreHref } from "@/lib/explore-params"

// Build the list of page numbers to show, inserting "…" where numbers are
// skipped. Always includes the first page, last page and neighbours of the
// current page; for short catalogs (<= 7 pages) every page is shown.
function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ])
  if (currentPage <= 4) {
    ;[2, 3, 4, 5].forEach((page) => pages.add(page))
  }
  if (currentPage >= totalPages - 3) {
    ;[totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1].forEach(
      (page) => pages.add(page)
    )
  }

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b)

  const items = []
  let previous = 0
  for (const page of sorted) {
    if (previous && page - previous > 1) {
      items.push(`ellipsis-${previous}`)
    }
    items.push(page)
    previous = page
  }
  return items
}

const PAGE_BASE_CLASS =
  "grid size-9 place-items-center rounded-full text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"

export function ExplorePagination({ filters, pagination }) {
  if (!pagination || pagination.totalPages <= 1) return null

  const pageHref = (page) =>
    `${buildExploreHref(filters, { page })}#explore-results`
  const pageItems = getPageItems(pagination.page, pagination.totalPages)

  return (
    <nav
      aria-label="Product pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
    >
      {/* Previous */}
      {pagination.hasPreviousPage ? (
        <Link
          href={pageHref(pagination.page - 1)}
          aria-label="Previous page"
          className={cn(
            PAGE_BASE_CLASS,
            "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            PAGE_BASE_CLASS,
            "pointer-events-none text-muted-foreground opacity-40"
          )}
        >
          <ChevronLeft className="size-4" />
          <span className="sr-only">Previous page</span>
        </span>
      )}

      {/* Page numbers */}
      {pageItems.map((item) => {
        if (typeof item !== "number") {
          return (
            <span
              key={item}
              aria-hidden="true"
              className="grid size-9 place-items-center text-sm text-muted-foreground"
            >
              …
            </span>
          )
        }

        const isCurrent = item === pagination.page
        return (
          <Link
            key={item}
            href={pageHref(item)}
            aria-label={`Page ${item}`}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              PAGE_BASE_CLASS,
              isCurrent
                ? "bg-brand text-brand-foreground shadow-md shadow-brand/25"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item}
          </Link>
        )
      })}

      {/* Next */}
      {pagination.hasNextPage ? (
        <Link
          href={pageHref(pagination.page + 1)}
          aria-label="Next page"
          className={cn(
            PAGE_BASE_CLASS,
            "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            PAGE_BASE_CLASS,
            "pointer-events-none text-muted-foreground opacity-40"
          )}
        >
          <ChevronRight className="size-4" />
          <span className="sr-only">Next page</span>
        </span>
      )}
    </nav>
  )
}
