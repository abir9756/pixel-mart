"use client"

// ---------------------------------------------------------------------------
// Results toolbar for /explore: result count, the "Sort by" dropdown and the
// mobile "Filters" button that opens the filter panel in a slide-in sheet.
//
// Sorting and filtering are backend-driven: every control pushes a new
// /explore URL with router.push(), the server page reads `searchParams` and
// re-queries MongoDB. `startTransition` keeps the old results visible with a
// subtle pending state while the server responds.
// ---------------------------------------------------------------------------
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { ProductFilters } from "@/components/explore/product-filters"
import { buildExploreHref, countActiveFilters } from "@/lib/explore-params"
import { SORT_OPTIONS } from "@/lib/product-constants"

export function ExploreControls({ filters, facets, pagination, filterKey }) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [isSorting, startSorting] = useTransition()

  const activeCount = countActiveFilters(filters)

  // "Showing 1–12 of 30 products" (singular wording for a single result).
  let rangeText = "Showing 0 products"
  if (pagination.total > 0) {
    rangeText =
      pagination.from === pagination.to
        ? `Showing ${pagination.from} of ${pagination.total} product${
            pagination.total === 1 ? "" : "s"
          }`
        : `Showing ${pagination.from}–${pagination.to} of ${pagination.total} products`
  }

  function handleSortChange(nextSort) {
    if (!nextSort || nextSort === filters.sort) return
    startSorting(() => {
      // Sorting keeps every active filter; page resets to 1.
      router.push(buildExploreHref(filters, { sort: nextSort, page: 1 }))
    })
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile filter trigger */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setSheetOpen(true)}
            className="h-9 shrink-0 rounded-full border-border bg-card px-3.5 text-xs font-semibold lg:hidden"
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {activeCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
                {activeCount}
              </span>
            )}
          </Button>

          <p
            className="truncate text-xs text-muted-foreground sm:text-sm"
            aria-live="polite"
          >
            {rangeText}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            Sort by:
          </span>
          <Select
            items={SORT_OPTIONS}
            value={filters.sort}
            onValueChange={handleSortChange}
          >
            <SelectTrigger
              aria-label="Sort products"
              className="h-9 min-w-[170px] rounded-full border-border bg-card px-3.5 text-xs font-medium sm:text-sm"
            >
              <SelectValue />
              {isSorting && (
                <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
              )}
            </SelectTrigger>
            <SelectContent
              align="end"
              sideOffset={6}
              className="rounded-xl p-1 shadow-lg"
            >
              <SelectGroup>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="rounded-lg px-2.5 py-1.5"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mobile filter sheet. The filter panel is keyed by the applied URL
          filters, so its draft resets after every navigation (same as the
          desktop sidebar). */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="left"
          className="w-[90%] max-w-sm gap-0 overflow-y-auto p-0"
        >
          <SheetTitle className="sr-only">Filter products</SheetTitle>
          <SheetDescription className="sr-only">
            Refine products by category, price range, rating and file type.
          </SheetDescription>
          <div className="p-5">
            <ProductFilters
              key={filterKey}
              idPrefix="sheet"
              filters={filters}
              facets={facets}
              onApplied={() => setSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
