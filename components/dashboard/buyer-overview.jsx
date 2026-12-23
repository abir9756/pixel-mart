// ---------------------------------------------------------------------------
// Buyer dashboard overview (/dashboard/buyer).
//
// Renders real data from lib/buyer.js:
//   - Total Purchases / Total Spent / Downloads / Total Reviews stat cards
//   - Recent Purchases (individual items from paid orders) with Download
//   - Recently Accessed Downloads (items with a real lastAccessedAt)
// ---------------------------------------------------------------------------
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  PackageOpen,
  ShoppingCart,
  Star,
  Wallet,
} from "lucide-react"
import { cn } from "cn"

import { DownloadButton } from "@/components/dashboard/download-button"
import { formatCurrency, formatNumber } from "@/lib/format"

function getFirstName(name) {
  return (
    String(name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)[0] || "there"
  )
}

function ProductThumb({ thumbnail, name, className }) {
  if (thumbnail) {
    return (
      // Product thumbnails are local generated JPGs; next/image is avoided in
      // this compact row to keep the client boundary simple.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnail}
        alt=""
        loading="lazy"
        className={cn(
          "size-12 shrink-0 rounded-xl border border-border/60 object-cover",
          className
        )}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand/20 to-ink/10 text-xs font-bold text-ink",
        className
      )}
    >
      {String(name ?? "PM")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  )
}

export function BuyerOverview({ user, data }) {
  const stats = data?.stats ?? {}
  const recentPurchases = data?.recentPurchases ?? []
  const recentDownloads = data?.recentDownloads ?? []
  const firstName = getFirstName(user?.name)

  const statCards = [
    {
      label: "Total Purchases",
      value: formatNumber(stats.totalPurchases ?? 0),
      hint:
        (stats.purchasesThisMonth ?? 0) > 0
          ? `+${stats.purchasesThisMonth} this month`
          : "No purchases this month",
      positive: (stats.purchasesThisMonth ?? 0) > 0,
      icon: ShoppingCart,
      tint: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
    },
    {
      label: "Total Spent",
      value: formatCurrency(stats.totalSpent ?? 0),
      hint:
        (stats.paidOrderCount ?? 0) > 0
          ? `Avg ${formatCurrency(stats.averageOrderValue)} / order`
          : "No spending yet",
      positive: (stats.paidOrderCount ?? 0) > 0,
      icon: Wallet,
      tint: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
    },
    {
      label: "Downloads",
      value: formatNumber(stats.downloadableProducts ?? 0),
      hint:
        (stats.downloadableProducts ?? 0) > 0
          ? `${stats.accessedDownloads ?? 0} accessed so far`
          : "Purchased files appear here",
      positive: (stats.downloadableProducts ?? 0) > 0,
      icon: Download,
      tint: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300",
    },
    {
      label: "Total Reviews",
      value: formatNumber(stats.totalReviews ?? 0),
      hint:
        (stats.totalReviews ?? 0) > 0
          ? `Avg ${Number(stats.averageRating ?? 0).toFixed(1)} / 5 rating`
          : "Share your first review",
      positive: (stats.totalReviews ?? 0) > 0,
      icon: Star,
      tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    },
  ]

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <header>
        <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-foreground sm:text-[28px]">
          Welcome back, {firstName}!{" "}
          <span aria-hidden="true" className="inline-block">
            👋
          </span>
        </h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          Here&apos;s your activity overview on PixelMart.
        </p>
      </header>

      {/* Stat cards */}
      <section
        aria-label="Buyer statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <article
              key={stat.label}
              className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm shadow-ink/[0.03] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-xl",
                      stat.tint
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              </div>

              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <p className="text-[26px] leading-none font-extrabold tracking-tight text-foreground">
                  {stat.value}
                </p>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-[11px] font-semibold",
                    stat.positive ? "text-emerald-600" : "text-muted-foreground"
                  )}
                >
                  {stat.positive ? <ArrowUpRight className="size-3.5" /> : null}
                  {stat.hint}
                </span>
              </div>
            </article>
          )
        })}
      </section>

      {/* Recent purchases + recently accessed downloads */}
      <div className="grid items-start gap-5 xl:grid-cols-[1.45fr_1fr]">
        {/* Recent Purchases */}
        <section
          aria-labelledby="recent-purchases-heading"
          className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm shadow-ink/[0.03] sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="recent-purchases-heading"
              className="text-[15px] font-bold text-foreground"
            >
              Recent Purchases
            </h2>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300"
            >
              View All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentPurchases.length === 0 ? (
            <DashboardEmptyState
              icon={ShoppingCart}
              title="No purchases yet"
              description="Explore the marketplace to find your first digital product."
              actionHref="/explore"
              actionLabel="Explore Products"
            />
          ) : (
            <ul className="mt-3 divide-y divide-border/70">
              {recentPurchases.map((purchase) => (
                <li
                  key={purchase.key}
                  className="flex flex-wrap items-center gap-3 py-3 first:pt-1.5 last:pb-0"
                >
                  <ProductThumb
                    thumbnail={purchase.thumbnail}
                    name={purchase.name}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={purchase.orderHref}
                      className="block truncate text-[13px] font-semibold text-foreground hover:text-brand"
                    >
                      {purchase.name}
                    </Link>
                    <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                      <span className="font-semibold text-foreground/80">
                        {purchase.priceLabel}
                      </span>{" "}
                      · {purchase.dateLabel}
                    </p>
                  </div>

                  {purchase.canDownload ? (
                    <DownloadButton
                      orderNumber={purchase.orderNumber}
                      productSlug={purchase.productSlug}
                      productName={purchase.name}
                      className="h-8 shrink-0 px-3.5 text-[11.5px]"
                    />
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      Processing
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently Accessed Downloads */}
        <section
          aria-labelledby="recent-downloads-heading"
          className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm shadow-ink/[0.03] sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="recent-downloads-heading"
              className="text-[15px] font-bold text-foreground"
            >
              Recently Accessed Downloads
            </h2>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300"
            >
              View All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentDownloads.length === 0 ? (
            <DashboardEmptyState
              icon={PackageOpen}
              title="No downloads yet"
              description="Download a product from Recent Purchases and it will show up here."
            />
          ) : (
            <ul className="mt-3 divide-y divide-border/70">
              {recentDownloads.map((download) => (
                <li
                  key={download.key}
                  className="flex items-center gap-3 py-3 first:pt-1.5 last:pb-0"
                >
                  <Link
                    href={download.orderHref}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
                  >
                    <ProductThumb
                      thumbnail={download.thumbnail}
                      name={download.name}
                      className="size-11 rounded-lg"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-foreground">
                        {download.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                        Accessed {download.accessedLabel}
                      </span>
                    </span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-muted/70 text-muted-foreground"
                  >
                    <Download className="size-3.5" />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}) {
  return (
    <div className="mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/25 px-4 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actionHref ? (
        <Link
          href={actionHref}
          className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
        >
          {actionLabel}
          <ArrowRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  )
}
