// ---------------------------------------------------------------------------
// My Purchases table (/dashboard/buyer/purchases).
//
// Server-rendered from the buyer's real orders:
//   Order ID | Purchase Date | Products | Total Amount | Payment | Order
//   Status | Action (View -> order details page)
//
// Pagination is URL-driven (?page=2) and handled by listBuyerOrders().
// ---------------------------------------------------------------------------
import Link from "next/link"
import {
  ChevronLeft,
  ChevronRight,
  ReceiptText,
  ShoppingBag,
} from "lucide-react"
import { cn } from "cn"

import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STATUS_TONES = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
  completed:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300",
  pending:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  processing:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  failed:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
  refunded:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/25 dark:bg-slate-500/10 dark:text-slate-300",
  cancelled:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
}

function formatStatusLabel(value) {
  const text = String(value ?? "").trim()
  if (!text) return "—"
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

function StatusPill({ value, className }) {
  const key = String(value ?? "").toLowerCase()
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        STATUS_TONES[key] ?? "border-border bg-muted text-muted-foreground",
        className
      )}
    >
      {formatStatusLabel(value)}
    </span>
  )
}

function OrderThumb({ thumbnail, name }) {
  if (thumbnail) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnail}
        alt=""
        loading="lazy"
        className="size-10 shrink-0 rounded-lg border border-border/60 object-cover"
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-lg bg-linear-to-br from-brand/20 to-ink/10 text-[10px] font-bold text-ink"
    >
      {String(name ?? "PM")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  )
}

// 1..5 => [1,2,3,4,5]; larger sets collapse around the current page.
function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set([1, totalPages, currentPage])
  if (currentPage > 1) pages.add(currentPage - 1)
  if (currentPage < totalPages) pages.add(currentPage + 1)

  const sorted = [...pages].sort((a, b) => a - b)
  const items = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) items.push("ellipsis")
    items.push(sorted[i])
  }
  return items
}

function PurchasesPagination({ pagination }) {
  if (!pagination || pagination.total === 0) return null

  const { page, totalPages } = pagination
  if (totalPages <= 1) return null

  const pageItems = getPageItems(page, totalPages)

  return (
    <nav
      aria-label="Purchases pagination"
      className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
    >
      {pagination.hasPreviousPage ? (
        <Link
          href={`/dashboard/buyer/purchases?page=${page - 1}`}
          aria-label="Previous page"
          className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground/40"
        >
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pageItems.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="grid size-8 place-items-center text-xs text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={`/dashboard/buyer/purchases?page=${item}`}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              "grid size-8 place-items-center rounded-lg border text-xs font-semibold transition-colors",
              item === page
                ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
                : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground"
            )}
          >
            {item}
          </Link>
        )
      )}

      {pagination.hasNextPage ? (
        <Link
          href={`/dashboard/buyer/purchases?page=${page + 1}`}
          aria-label="Next page"
          className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground/40"
        >
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  )
}

export function BuyerPurchases({ orders, pagination }) {
  return (
    <div>
      <DashboardPageHeader
        title="My Purchases"
        description="Track your orders and download your products."
      />

      {orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
            <ShoppingBag className="size-7" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground">
            No purchases yet
          </h2>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
            When you buy a digital product, your order and downloads will appear
            here.
          </p>
          <Link
            href="/explore"
            className={cn(
              buttonVariants(),
              "mt-5 h-9 rounded-full bg-brand px-5 text-xs font-semibold text-white hover:bg-brand/90"
            )}
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <section
          aria-label="Order history"
          className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]"
        >
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                <TableHead className="h-11 px-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Order ID
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Purchase Date
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Products
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Total Amount
                </TableHead>
                <TableHead className="h-11 px-4 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Payment Status
                </TableHead>
                <TableHead className="h-11 px-4 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Order Status
                </TableHead>
                <TableHead className="h-11 px-4 text-right text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.map((order) => {
                const firstItem = order.items[0]
                const extraItems = Math.max(0, order.items.length - 1)

                return (
                  <TableRow
                    key={order.orderNumber}
                    className="border-border/60 hover:bg-muted/20"
                  >
                    <TableCell className="px-4 py-4 align-middle">
                      <span className="text-[13px] font-bold text-foreground">
                        #{order.orderNumber}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-4 align-middle">
                      <span className="text-[12.5px] text-muted-foreground">
                        {order.dateLabel}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-4 align-middle">
                      <div className="flex items-center gap-2.5">
                        <OrderThumb
                          thumbnail={firstItem?.thumbnail}
                          name={firstItem?.name}
                        />
                        <div className="min-w-0">
                          <p className="max-w-[190px] truncate text-[12.5px] font-semibold text-foreground">
                            {firstItem?.name || "Digital product"}
                          </p>
                          {extraItems > 0 ? (
                            <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                              + {extraItems} more{" "}
                              {extraItems === 1 ? "item" : "items"}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-4 align-middle">
                      <span className="text-[13px] font-bold text-foreground">
                        {order.totalLabel}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-center align-middle">
                      <StatusPill value={order.paymentStatus} />
                    </TableCell>

                    <TableCell className="px-4 py-4 text-center align-middle">
                      <StatusPill value={order.orderStatus} />
                    </TableCell>

                    <TableCell className="px-4 py-4 text-right align-middle">
                      <Link
                        href={order.detailHref}
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-card px-4 text-[11.5px] font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          <PurchasesPagination pagination={pagination} />
        </section>
      )}

      {orders.length > 0 ? (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-muted-foreground">
          <ReceiptText className="size-3.5" />
          Showing {pagination.from}–{pagination.to} of {pagination.total} orders
        </p>
      ) : null}
    </div>
  )
}
