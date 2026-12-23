"use client"

// ---------------------------------------------------------------------------
// Explore filter panel (used in the desktop sidebar and inside the mobile
// filter sheet).
//
// HOW FILTERING WORKS
//   1. The URL query string is the single source of truth. The server page
//      reads it (Next.js `searchParams`), calls the backend and passes the
//      applied `filters` + catalog `facets` down as props.
//   2. This component keeps a local DRAFT while the visitor ticks boxes, moves
//      the price slider or types a price. Nothing is fetched yet.
//   3. Pressing "Apply Filters" pushes a new /explore URL with router.push().
//      The server re-renders the page with the new searchParams, so the
//      backend does ALL filtering, sorting and pagination.
//   4. The parent keys this component with the serialized applied filters.
//      Whenever the URL changes (Apply, Clear all, removing a filter chip,
//      pagination) React remounts it and the draft starts fresh from the new
//      props. This avoids an effect copying props into state on every change.
// ---------------------------------------------------------------------------
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronUp,
  Filter,
  Loader2,
  Plus,
  SlidersHorizontal,
  Star,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { buildExploreHref, countActiveFilters } from "@/lib/explore-params"
import { PRICE_SLIDER_MAX, RATING_OPTIONS } from "@/lib/product-constants"

// Lists longer than these show a "+ Show More" toggle like the design.
const VISIBLE_CATEGORY_COUNT = 5
const VISIBLE_FILE_TYPE_COUNT = 4

// "12" -> 12, "" / "abc" -> null (unbounded)
function parsePriceInput(text) {
  const trimmed = String(text ?? "").trim()
  if (!trimmed) return null
  const value = Number(trimmed)
  if (!Number.isFinite(value)) return null
  return Math.max(0, value)
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function ProductFilters({
  filters,
  facets,
  onApplied,
  // Keeps DOM ids unique when the panel is mounted twice (desktop sidebar +
  // mobile sheet). Without it, clicking a <label> in the sheet would toggle
  // the hidden sidebar checkbox that shares the same id.
  idPrefix = "filters",
}) {
  const router = useRouter()
  const [isApplying, startApplying] = useTransition()

  function makeInputId(group, value) {
    const slug = String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
    return `explore-${idPrefix}-${group}-${slug}`
  }

  // ---- Draft state (initialized once from the applied URL filters) --------
  const [selectedCategories, setSelectedCategories] = useState(() => [
    ...(filters.categories ?? []),
  ])
  const [selectedFileTypes, setSelectedFileTypes] = useState(() => [
    ...(filters.fileTypes ?? []),
  ])
  const [minPriceText, setMinPriceText] = useState(() =>
    filters.minPrice != null ? String(filters.minPrice) : ""
  )
  const [maxPriceText, setMaxPriceText] = useState(() =>
    filters.maxPrice != null ? String(filters.maxPrice) : ""
  )
  const [rating, setRating] = useState(() => filters.rating ?? null)

  // "Show more" expanders. Start expanded when an applied filter is hidden
  // behind the collapsed list so active checkboxes are always visible.
  const [showAllCategories, setShowAllCategories] = useState(() => {
    const visibleValues = (facets?.categories ?? [])
      .slice(0, VISIBLE_CATEGORY_COUNT)
      .map((option) => option.value)
    return (filters.categories ?? []).some(
      (value) => !visibleValues.includes(value)
    )
  })
  const [showAllFileTypes, setShowAllFileTypes] = useState(() => {
    const visibleValues = (facets?.fileTypes ?? [])
      .slice(0, VISIBLE_FILE_TYPE_COUNT)
      .map((option) => option.value)
    return (filters.fileTypes ?? []).some(
      (value) => !visibleValues.includes(value)
    )
  })

  const categories = facets?.categories ?? []
  const fileTypes = facets?.fileTypes ?? []
  const ratingFacets = facets?.ratings ?? []

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, VISIBLE_CATEGORY_COUNT)
  const visibleFileTypes = showAllFileTypes
    ? fileTypes
    : fileTypes.slice(0, VISIBLE_FILE_TYPE_COUNT)

  // ---- Price range --------------------------------------------------------
  const parsedMin = parsePriceInput(minPriceText)
  const parsedMax = parsePriceInput(maxPriceText)
  const sliderMax = Math.max(
    PRICE_SLIDER_MAX,
    10,
    Math.ceil(parsedMin ?? 0),
    Math.ceil(parsedMax ?? 0)
  )
  // If the visitor typed min > max, still show a sensible range on the slider.
  const rawLower = parsedMin ?? 0
  const rawUpper = parsedMax ?? sliderMax
  const sliderLower = clamp(Math.min(rawLower, rawUpper), 0, sliderMax)
  const sliderUpper = clamp(Math.max(rawLower, rawUpper), 0, sliderMax)

  function handleSliderChange(nextValue) {
    const [nextMin, nextMax] = Array.isArray(nextValue)
      ? nextValue
      : [nextValue, nextValue]
    const lower = Math.round(Number(nextMin) || 0)
    const upper = Math.round(Number(nextMax) || 0)
    // 0 for the lower bound and the current maximum for the upper bound mean
    // "no limit", so the URL stays clean (no minPrice/maxPrice parameters).
    setMinPriceText(lower <= 0 ? "" : String(lower))
    setMaxPriceText(upper >= sliderMax ? "" : String(upper))
  }

  // ---- Apply / Clear (these push the new URL to the server) ---------------
  function pushFilters(nextFilters) {
    const href = buildExploreHref(nextFilters)
    startApplying(() => {
      router.push(href)
      // Lets the mobile sheet close itself after applying.
      onApplied?.()
    })
  }

  function handleApply() {
    let nextMin = parsePriceInput(minPriceText)
    let nextMax = parsePriceInput(maxPriceText)

    // Flip a backwards range so the URL is always min <= max (the backend
    // normalizes this too, this just keeps links tidy).
    if (nextMin != null && nextMax != null && nextMin > nextMax) {
      ;[nextMin, nextMax] = [nextMax, nextMin]
    }

    pushFilters({
      ...filters, // keep the current sort order
      categories: selectedCategories,
      fileTypes: selectedFileTypes,
      minPrice: nextMin,
      maxPrice: nextMax,
      rating,
      page: 1, // any filter change goes back to the first page
    })
  }

  function handleClearAll() {
    setSelectedCategories([])
    setSelectedFileTypes([])
    setMinPriceText("")
    setMaxPriceText("")
    setRating(null)

    pushFilters({
      ...filters, // keep the current sort order
      categories: [],
      fileTypes: [],
      minPrice: null,
      maxPrice: null,
      rating: null,
      page: 1,
    })
  }

  const appliedCount = countActiveFilters(filters)
  const draftCount =
    selectedCategories.length +
    selectedFileTypes.length +
    (parsedMin != null || parsedMax != null ? 1 : 0) +
    (rating != null ? 1 : 0)

  return (
    <div className="flex flex-col">
      {/* Panel header */}
      <div className="flex items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-brand" />
          <h2 className="text-sm font-bold text-foreground">Filters</h2>
          {draftCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-brand/15 text-[10px] font-bold text-brand">
              {draftCount}
            </span>
          )}
        </div>
        {(appliedCount > 0 || draftCount > 0) && (
          <button
            type="button"
            onClick={handleClearAll}
            disabled={isApplying}
            className="text-xs font-semibold text-brand transition-colors hover:text-brand/80 disabled:opacity-50"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="divide-y divide-border/70 border-t border-border/70">
        {/* ------------------------------ Category ------------------------- */}
        <section className="py-4" aria-labelledby="filter-category-heading">
          <div className="flex items-center justify-between gap-2">
            <h3
              id="filter-category-heading"
              className="text-xs font-bold tracking-wide text-foreground uppercase"
            >
              Category
            </h3>
            {selectedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="text-[11px] font-semibold text-brand transition-colors hover:text-brand/80"
              >
                Clear
              </button>
            )}
          </div>

          {visibleCategories.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              No categories available yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {visibleCategories.map((option) => {
                const inputId = makeInputId("category", option.value)
                return (
                  <label
                    key={option.value}
                    htmlFor={inputId}
                    className="group flex cursor-pointer items-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Checkbox
                      id={inputId}
                      checked={selectedCategories.includes(option.value)}
                      onCheckedChange={(checked) =>
                        setSelectedCategories((current) =>
                          checked
                            ? [...new Set([...current, option.value])]
                            : current.filter((item) => item !== option.value)
                        )
                      }
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {option.label}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground/80">
                      ({option.count})
                    </span>
                  </label>
                )
              })}
            </div>
          )}

          {categories.length > VISIBLE_CATEGORY_COUNT && (
            <button
              type="button"
              onClick={() => setShowAllCategories((open) => !open)}
              aria-expanded={showAllCategories}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand/80"
            >
              {showAllCategories ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <Plus className="size-3.5" />
              )}
              {showAllCategories ? "Show Less" : "Show More"}
            </button>
          )}
        </section>

        {/* ----------------------------- Price range ----------------------- */}
        <section className="py-4" aria-labelledby="filter-price-heading">
          <div className="flex items-center justify-between gap-2">
            <h3
              id="filter-price-heading"
              className="text-xs font-bold tracking-wide text-foreground uppercase"
            >
              Price Range
            </h3>
            {(minPriceText || maxPriceText) && (
              <button
                type="button"
                onClick={() => {
                  setMinPriceText("")
                  setMaxPriceText("")
                }}
                className="text-[11px] font-semibold text-brand transition-colors hover:text-brand/80"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                placeholder="Min"
                aria-label="Minimum price"
                value={minPriceText}
                onChange={(event) => setMinPriceText(event.target.value)}
                className="h-9 rounded-full bg-background pr-2 pl-7 text-sm"
              />
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                placeholder="Max"
                aria-label="Maximum price"
                value={maxPriceText}
                onChange={(event) => setMaxPriceText(event.target.value)}
                className="h-9 rounded-full bg-background pr-2 pl-7 text-sm"
              />
            </div>
          </div>

          {/* Dual-thumb price slider: orange track + orange-ringed thumbs. */}
          <div className="mt-5 px-1">
            <Slider
              min={0}
              max={sliderMax}
              step={1}
              value={[sliderLower, sliderUpper]}
              onValueChange={handleSliderChange}
              aria-label="Price range"
              className={cn(
                "[&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-ink/10",
                "[&_[data-slot=slider-range]]:bg-brand",
                "[&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-brand [&_[data-slot=slider-thumb]]:ring-brand/25"
              )}
            />
            <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
              <span>$0</span>
              <span>${sliderMax}</span>
            </div>
          </div>
        </section>

        {/* ------------------------------- Rating -------------------------- */}
        <section className="py-4" aria-labelledby="filter-rating-heading">
          <div className="flex items-center justify-between gap-2">
            <h3
              id="filter-rating-heading"
              className="text-xs font-bold tracking-wide text-foreground uppercase"
            >
              Rating
            </h3>
            {rating != null && (
              <button
                type="button"
                onClick={() => setRating(null)}
                className="text-[11px] font-semibold text-brand transition-colors hover:text-brand/80"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2.5">
            {RATING_OPTIONS.map((option) => {
              const count =
                ratingFacets.find((item) => item.value === option.value)
                  ?.count ?? 0
              const inputId = makeInputId("rating", option.value)
              return (
                <label
                  key={option.value}
                  htmlFor={inputId}
                  className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Checkbox
                    id={inputId}
                    checked={rating === option.value}
                    // Single-select: picking a new rating replaces the old
                    // one; unchecking the active one removes the filter.
                    onCheckedChange={(checked) =>
                      setRating(checked ? option.value : null)
                    }
                  />
                  <span
                    className="flex shrink-0 items-center gap-0.5"
                    aria-hidden="true"
                  >
                    {Array.from({ length: option.value }, (_, index) => (
                      <Star
                        key={index}
                        className="size-3 fill-brand text-brand"
                      />
                    ))}
                  </span>
                  <span className="whitespace-nowrap">&amp; above</span>
                  <span className="ml-auto shrink-0 text-[11px] text-muted-foreground/80">
                    ({count})
                  </span>
                </label>
              )
            })}
          </div>
        </section>

        {/* ------------------------------ File type ------------------------ */}
        <section className="py-4" aria-labelledby="filter-filetype-heading">
          <div className="flex items-center justify-between gap-2">
            <h3
              id="filter-filetype-heading"
              className="text-xs font-bold tracking-wide text-foreground uppercase"
            >
              File Type
            </h3>
            {selectedFileTypes.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedFileTypes([])}
                className="text-[11px] font-semibold text-brand transition-colors hover:text-brand/80"
              >
                Clear
              </button>
            )}
          </div>

          {visibleFileTypes.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              No file types available yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {visibleFileTypes.map((option) => {
                const inputId = makeInputId("filetype", option.value)
                return (
                  <label
                    key={option.value}
                    htmlFor={inputId}
                    className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Checkbox
                      id={inputId}
                      checked={selectedFileTypes.includes(option.value)}
                      onCheckedChange={(checked) =>
                        setSelectedFileTypes((current) =>
                          checked
                            ? [...new Set([...current, option.value])]
                            : current.filter((item) => item !== option.value)
                        )
                      }
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {option.label}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground/80">
                      ({option.count})
                    </span>
                  </label>
                )
              })}
            </div>
          )}

          {fileTypes.length > VISIBLE_FILE_TYPE_COUNT && (
            <button
              type="button"
              onClick={() => setShowAllFileTypes((open) => !open)}
              aria-expanded={showAllFileTypes}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand/80"
            >
              {showAllFileTypes ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <Plus className="size-3.5" />
              )}
              {showAllFileTypes ? "Show Less" : "Show More"}
            </button>
          )}
        </section>
      </div>

      {/* Apply: pushes the drafted filters to the URL -> backend handles them */}
      <Button
        type="button"
        onClick={handleApply}
        disabled={isApplying}
        className="mt-4 h-10 w-full rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/25 hover:bg-brand/90"
      >
        {isApplying ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Filter className="size-4" />
        )}
        {isApplying ? "Applying..." : "Apply Filters"}
      </Button>
    </div>
  )
}
