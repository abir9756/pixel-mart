// ---------------------------------------------------------------------------
// Role dashboard overview.
//
// Both /dashboard/buyer and /dashboard/seller render this component, passing
// their own config object from lib/dashboard-data.js:
//   <DashboardOverview config={buyerDashboard} user={session.user} />
//   <DashboardOverview config={sellerDashboard} user={session.user} />
//
// The stats, recent items and access list are all driven by `config`, so the
// buyer and seller views stay visually consistent but show different content.
// ---------------------------------------------------------------------------
import Link from "next/link"
import { ArrowRight, Check, ShieldCheck } from "lucide-react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getRoleLabel } from "@/lib/roles"

// Status pill colors for the recent items lists.
const statusToneClasses = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  pending:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
}

export function DashboardOverview({ config, user }) {
  const HeaderIcon = config.headerIcon
  const PrimaryActionIcon = config.primaryAction.icon
  const firstName =
    String(user?.name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)[0] || "there"
  const roleLabel = getRoleLabel(user)

  return (
    <div className="space-y-6">
      {/* Page heading + role-aware primary action */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand">
            <HeaderIcon className="size-3.5" />
            {config.eyebrow}
          </p>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-[28px]">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {config.description}
          </p>
        </div>

        <Link
          href={config.primaryAction.href}
          className={cn(
            buttonVariants(),
            "h-10 w-fit shrink-0 rounded-full bg-brand px-4 text-brand-foreground shadow-md shadow-brand/20 hover:bg-brand/90"
          )}
        >
          <PrimaryActionIcon className="size-4" />
          {config.primaryAction.label}
        </Link>
      </section>

      {/* Summary stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {config.stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                </div>
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl",
                    stat.tint
                  )}
                >
                  <Icon className="size-5" />
                </span>
              </div>
              <p className="mt-3 text-[11.5px] text-muted-foreground">
                {stat.hint}
              </p>
            </div>
          )
        })}
      </section>

      {/* Recent orders/sales + role access details */}
      <div className="grid items-start gap-4 lg:grid-cols-[1.65fr_1fr]">
        <section
          id={config.itemsSectionId}
          className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-foreground">
                {config.itemsTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {config.itemsDescription}
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {config.itemsViewAllLabel}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-border">
            {config.items.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 py-3.5 first:pt-1 last:pb-0"
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br text-white shadow-sm",
                      item.gradient
                    )}
                  >
                    <Icon className="size-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.meta}
                    </p>
                  </div>

                  <div className="ml-auto flex items-center gap-3">
                    <span className="text-sm font-bold text-foreground">
                      {item.amount}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        statusToneClasses[item.statusTone] ??
                          "border-border text-muted-foreground"
                      )}
                    >
                      {item.status}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <aside
          id={config.accessSectionId}
          className="flex scroll-mt-24 flex-col gap-4"
        >
          {/* Role access card */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
                <ShieldCheck className="size-4.5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  {config.accessTitle}
                </h2>
                <p className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">
                  Role-based access
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {config.accessDescription}
            </p>

            <ul className="mt-4 space-y-2.5">
              {config.accessItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-foreground"
                >
                  <span className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
              {config.accessNote}
            </p>

            <Link
              href={config.accessAction.href}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 h-9 w-full rounded-full text-xs font-semibold"
              )}
            >
              {config.accessAction.label}
            </Link>
          </div>

          {/* Signed-in account reminder */}
          <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-ink-foreground">
            <div
              aria-hidden="true"
              className="absolute -top-8 -right-8 size-24 rounded-full border border-white/10"
            />
            <p className="relative text-xs text-white/60">Signed in as</p>
            <p className="relative mt-1 truncate text-base font-bold">
              {user?.name || "PixelMart user"}
            </p>
            <p className="relative truncate text-xs text-white/60">
              {user?.email}
            </p>
            <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[11px] font-semibold text-brand-foreground">
              <ShieldCheck className="size-3.5" />
              {roleLabel} access
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
