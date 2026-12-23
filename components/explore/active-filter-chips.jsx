// ---------------------------------------------------------------------------
// Active filter chips shown under the toolbar (server component).
//
// Each chip is a <Link> that removes ONE active filter from the URL while
// keeping the rest (including sort). The "Clear all" link drops every filter
// and keeps the chosen sort. Because filters live in the URL, the server
// re-queries the backend on every chip click — no client state needed.
// ---------------------------------------------------------------------------
import Link from "next/link"
import { X } from "lucide-react"

import { buildExploreHref } from "@/lib/explore-params"

const CHIP_CLASS =
  "inline-flex items-center gap-1 rounded-full border border-brand/25 bg-brand/10 py-1 pr-2 pl-2.5 text-xs font-medium text-foreground transition-colors hover:border-brand/50 hover:bg-brand/15 focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"

export function ActiveFilterChips({ filters }) {
  const chips = []

  for (const category of filters.categories ?? []) {
    chips.push({
      key: `category:${category}`,
      label: category,
      href: buildExploreHref(filters, {
        categories: filters.categories.filter((value) => value !== category),
        page: 1,
      }),
    })
  }

  for (const fileType of filters.fileTypes ?? []) {
    chips.push({
      key: `fileType:${fileType}`,
      label: fileType,
      href: buildExploreHref(filters, {
        fileTypes: filters.fileTypes.filter((value) => value !== fileType),
        page: 1,
      }),
    })
  }

  if (filters.minPrice != null) {
    chips.push({
      key: "minPrice",
      label: `Min $${filters.minPrice}`,
      href: buildExploreHref(filters, { minPrice: null, page: 1 }),
    })
  }

  if (filters.maxPrice != null) {
    chips.push({
      key: "maxPrice",
      label: `Max $${filters.maxPrice}`,
      href: buildExploreHref(filters, { maxPrice: null, page: 1 }),
    })
  }

  if (filters.rating != null) {
    chips.push({
      key: "rating",
      label: `${filters.rating}★ & above`,
      href: buildExploreHref(filters, { rating: null, page: 1 }),
    })
  }

  if (chips.length === 0) return null

  const clearAllHref = buildExploreHref({ sort: filters.sort })

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Active:</span>

      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          aria-label={`Remove ${chip.label} filter`}
          className={CHIP_CLASS}
        >
          {chip.label}
          <X className="size-3 text-muted-foreground" />
        </Link>
      ))}

      {chips.length > 1 && (
        <Link
          href={clearAllHref}
          className="ml-1 text-xs font-semibold text-brand transition-colors hover:text-brand/80"
        >
          Clear all
        </Link>
      )}
    </div>
  )
}
