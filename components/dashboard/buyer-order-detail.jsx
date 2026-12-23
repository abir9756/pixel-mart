// ---------------------------------------------------------------------------
// Order details + transaction information
// (/dashboard/buyer/purchases/[orderNumber]).
//
// Only the buyer's own order is fetched (buyerId + orderNumber); another
// buyer's order number shows the 404 page.
// ---------------------------------------------------------------------------
import Link from "next/link"
import {
  ArrowLeft,
  CreditCard,
  Download,
  FileText,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { cn } from "cn"

import { DownloadButton } from "@/components/dashboard/download-button"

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

function StatusPill({ value }) {
  const key = String(value ?? "").toLowerCase()
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[11.5px] font-semibold",
        STATUS_TONES[key] ?? "border-border bg-muted text-muted-foreground"
      )}
    >
      {formatStatusLabel(value)}
    </span>
  )
}

function ItemThumb({ thumbnail, name }) {
  if (thumbnail) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnail}
        alt=""
        className="size-16 shrink-0 rounded-xl border border-border/60 object-cover"
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-16 shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand/20 to-ink/10 text-sm font-bold text-ink"
    >
      {String(name ?? "PM")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  )
}

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-[12px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-right text-[12.5px] font-semibold break-words text-foreground",
          mono && "font-mono text-[11.5px] font-medium"
        )}
      >
        {value}
      </dd>
    </div>
  )
}

export function BuyerOrderDetail({ order }) {
  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/dashboard/buyer/purchases"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to My Purchases
        </Link>
      </div>

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-foreground sm:text-[28px]">
            Order #{order.orderNumber}
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Placed on {order.dateTimeLabel} · {order.itemCount}{" "}
            {order.itemCount === 1 ? "item" : "items"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill value={order.paymentStatus} />
          <StatusPill value={order.orderStatus} />
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Purchased items */}
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]">
          <div className="flex items-center gap-2 border-b border-border/70 px-5 py-4">
            <PackageCheck className="size-4 text-brand" />
            <h2 className="text-[15px] font-bold text-foreground">
              Items in this order
            </h2>
          </div>

          <ul className="divide-y divide-border/70">
            {order.items.map((item, index) => (
              <li
                key={`${item.productSlug}-${index}`}
                className="flex flex-wrap items-center gap-4 px-5 py-4"
              >
                <ItemThumb thumbnail={item.thumbnail} name={item.name} />

                <div className="min-w-[140px] flex-1">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-brand"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.category}
                    {item.sellerName ? ` · by ${item.sellerName}` : ""}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {item.fileType ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground">
                        <FileText className="size-3" />
                        {item.fileType}
                      </span>
                    ) : null}
                    {item.lastAccessedAt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        <Download className="size-3" />
                        Previously downloaded
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="ml-auto flex flex-col items-end gap-2">
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-foreground">
                      {item.unitPriceLabel}
                    </p>
                    {item.regularPrice > item.unitPrice ? (
                      <p className="text-[11px] text-muted-foreground line-through">
                        {item.regularPriceLabel}
                      </p>
                    ) : null}
                  </div>
                  {order.canDownload ? (
                    <DownloadButton
                      orderNumber={order.orderNumber}
                      productSlug={item.productSlug}
                      productName={item.name}
                      className="h-8 px-3.5 text-[11.5px]"
                    />
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      Processing
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Transaction + order summary */}
        <aside className="space-y-5">
          <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03]">
            <div className="flex items-center gap-2">
              <CreditCard className="size-4 text-brand" />
              <h2 className="text-[15px] font-bold text-foreground">
                Transaction Details
              </h2>
            </div>

            <dl className="mt-3 divide-y divide-border/60">
              <InfoRow label="Order ID" value={`#${order.orderNumber}`} />
              <InfoRow label="Purchase date" value={order.dateTimeLabel} />
              <InfoRow
                label="Payment method"
                value={order.paymentMethod || "Card"}
              />
              <InfoRow
                label="Transaction ID"
                value={order.transactionId || "—"}
                mono
              />
              <InfoRow
                label="Payment status"
                value={formatStatusLabel(order.paymentStatus)}
              />
              <InfoRow
                label="Order status"
                value={formatStatusLabel(order.orderStatus)}
              />
              {order.paidAt ? (
                <InfoRow label="Paid at" value={order.paidAtLabel} />
              ) : null}
            </dl>
          </section>

          <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03]">
            <div className="flex items-center gap-2">
              <ReceiptText className="size-4 text-brand" />
              <h2 className="text-[15px] font-bold text-foreground">
                Order Summary
              </h2>
            </div>

            <dl className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">
                  Subtotal ({order.itemCount}{" "}
                  {order.itemCount === 1 ? "item" : "items"})
                </dt>
                <dd className="font-semibold text-foreground">
                  {order.totalLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="font-semibold text-foreground">$0.00</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-3">
                <dt className="text-sm font-bold text-foreground">
                  Total paid
                </dt>
                <dd className="text-lg font-extrabold tracking-tight text-foreground">
                  {order.totalLabel}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-[11.5px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              <span>
                This order is linked to your PixelMart account. Your downloads
                stay available here whenever you need them.
              </span>
            </div>
          </section>

          {order.billingName || order.billingEmail ? (
            <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03]">
              <div className="flex items-center gap-2">
                <UserRound className="size-4 text-brand" />
                <h2 className="text-[15px] font-bold text-foreground">
                  Billing Information
                </h2>
              </div>
              <dl className="mt-3 divide-y divide-border/60">
                {order.billingName ? (
                  <InfoRow label="Name" value={order.billingName} />
                ) : null}
                {order.billingEmail ? (
                  <InfoRow label="Email" value={order.billingEmail} />
                ) : null}
              </dl>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
