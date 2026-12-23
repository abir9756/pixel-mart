"use client"

// ---------------------------------------------------------------------------
// Shared dashboard frame for buyers and sellers.
//
// Layout matches the dashboard reference:
//   - dark navy sidebar (desktop) with brand logo, centered profile block,
//     role-aware nav and Logout
//   - white topbar (desktop) with product search, notification bell and avatar
//   - compact mobile topbar + dark slide-down menu
//   - light content area with soft peach/lavender decorative circles
//
// The Server Component layout (app/dashboard/layout.jsx) has already verified
// the session, so `user` is always a logged-in user by the time this renders.
// ---------------------------------------------------------------------------
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Loader2, LogOut, Menu, Search, X } from "lucide-react"

import { Logo } from "@/components/logo"
import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { cn } from "cn"
import { useSignOut } from "@/hooks/use-sign-out"
import { dashboardNavByRole } from "@/lib/dashboard-data"
import {
  BUYER_ROLE,
  getDashboardHref,
  getRoleLabel,
  getUserRole,
} from "@/lib/roles"

// Dashboard nav highlighting:
//   - "/dashboard/buyer" and "/dashboard/seller" only match exactly
//   - nested routes (e.g. /dashboard/buyer/purchases/ORD-1247) keep their
//     parent section active
//   - hash links (#recent-sales) only scroll and never mark a route active
function isDashboardNavActive(href, pathname) {
  if (!href || href.includes("#")) return false
  if (href === "/dashboard/buyer" || href === "/dashboard/seller") {
    return pathname === href
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

// Centered user block at the top of the dark sidebar / mobile menu.
function DashboardAccount({ user, roleLabel }) {
  return (
    <div className="flex flex-col items-center px-5 pt-5 pb-1 text-center">
      <UserAvatar
        user={user}
        className="size-14 ring-2 ring-white/20"
        fallbackClassName="bg-white/15 text-sm text-white"
      />
      <p className="mt-3 max-w-full truncate text-sm font-bold text-white">
        {user.name || "PixelMart user"}
      </p>
      <Badge
        variant="outline"
        className="mt-1.5 rounded-full border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-white/85"
      >
        {roleLabel}
      </Badge>
    </div>
  )
}

// Sidebar / mobile menu links.
function DashboardNav({ items, pathname, onNavigate }) {
  return (
    <nav aria-label="Dashboard navigation" className="flex flex-col gap-1.5">
      {items.map((item) => {
        const Icon = item.icon
        const isActive = isDashboardNavActive(item.href, pathname)

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
              isActive
                ? "bg-brand text-white shadow-lg shadow-brand/20"
                : "text-white/65 hover:bg-white/10 hover:text-white"
            )}
          >
            <Icon className="size-[18px] shrink-0" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

// Logout row pinned to the bottom of the sidebar.
function LogoutButton({ onSignOut, isSigningOut }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onSignOut}
      disabled={isSigningOut}
      className="h-10 w-full justify-start gap-3 rounded-xl px-3.5 text-[13.5px] font-medium text-white/65 hover:bg-white/10 hover:text-white"
    >
      {isSigningOut ? (
        <Loader2 className="size-[18px] animate-spin" />
      ) : (
        <LogOut className="size-[18px]" />
      )}
      {isSigningOut ? "Signing out..." : "Logout"}
    </Button>
  )
}

export function DashboardShell({ user, children, notificationCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()

  const role = getUserRole(user)
  const isBuyer = role === BUYER_ROLE
  const roleLabel = getRoleLabel(role)
  const dashboardHref = getDashboardHref(role)
  const avatarHref = isBuyer ? "/dashboard/buyer/profile" : dashboardHref
  const navItems = dashboardNavByRole[role] ?? dashboardNavByRole.buyer
  const badgeText = notificationCount > 9 ? "9+" : String(notificationCount)

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
  }

  function handleBellClick() {
    toast.add({
      title: "Notifications",
      description:
        notificationCount > 0
          ? `You have ${notificationCount} recent ${
              notificationCount === 1 ? "order update" : "order updates"
            }.`
          : "You're all caught up — no new notifications.",
      type: "info",
    })
  }

  return (
    <div className="min-h-svh bg-[#f5f7fd] dark:bg-background">
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* ---------------- Desktop dark sidebar ---------------- */}
        <aside className="sticky top-0 hidden h-svh flex-col overflow-hidden bg-ink text-white lg:flex">
          <div className="px-6 pt-6 pb-2">
            <Logo
              inverted
              imageClassName="h-9"
              wordmarkClassName="text-[24px]"
              className="gap-2"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            <DashboardAccount user={user} roleLabel={roleLabel} />
            <div className="mx-5 my-4 h-px bg-white/10" />
            <div className="px-3">
              <DashboardNav items={navItems} pathname={pathname} />
            </div>
          </div>

          <div className="mt-auto border-t border-white/10 p-4">
            <LogoutButton
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
            />
          </div>
        </aside>

        {/* ---------------- Main column ---------------- */}
        <div className="relative min-h-svh min-w-0 overflow-x-clip bg-[#f5f7fd] dark:bg-background">
          {/* Soft decorative circles like the dashboard reference */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-24 z-0 size-76 rounded-full bg-[#ffe1c7] opacity-75 blur-2xl dark:bg-brand/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-44 -right-12 z-0 size-40 rounded-full bg-[#ffd3b2] opacity-60 blur-xl dark:bg-brand/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-20 z-0 size-72 rounded-full bg-[#ffe3cc] opacity-75 blur-2xl dark:bg-brand/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-32 bottom-16 z-0 hidden size-32 rounded-full bg-[#e6e0ff] opacity-70 blur-2xl xl:block dark:bg-indigo-500/10"
          />

          {/* Mobile topbar */}
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/70 bg-card/90 px-4 backdrop-blur-xl lg:hidden">
            <Logo
              imageClassName="h-8"
              wordmarkClassName="text-[19px]"
              className="gap-2"
            />

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                aria-label={
                  notificationCount > 0
                    ? `Notifications, ${notificationCount} unread`
                    : "Notifications"
                }
                onClick={handleBellClick}
                className="relative grid size-9 place-items-center rounded-full text-foreground/75 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Bell className="size-[19px]" />
                {notificationCount > 0 ? (
                  <span className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] leading-none font-bold text-white">
                    {badgeText}
                  </span>
                ) : null}
              </button>

              <Link
                href={avatarHref}
                aria-label="Open profile"
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <UserAvatar
                  user={user}
                  className="size-8 ring-2 ring-brand/20"
                />
              </Link>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Toggle dashboard menu"
                aria-expanded={menuOpen}
                className="size-9 rounded-full"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? (
                  <X className="size-5" />
                ) : (
                  <Menu className="size-5" />
                )}
              </Button>
            </div>
          </header>

          {/* Mobile dark dropdown menu */}
          {menuOpen ? (
            <div className="relative z-30 border-b border-white/10 bg-ink px-4 pt-4 pb-5 text-white shadow-xl lg:hidden">
              <DashboardAccount user={user} roleLabel={roleLabel} />
              <div className="my-4 h-px bg-white/10" />
              <DashboardNav
                items={navItems}
                pathname={pathname}
                onNavigate={() => setMenuOpen(false)}
              />
              <div className="mt-4 border-t border-white/10 pt-3">
                <LogoutButton
                  onSignOut={handleSignOut}
                  isSigningOut={isSigningOut}
                />
              </div>
            </div>
          ) : null}

          {/* Desktop topbar: search + bell + avatar */}
          <header className="sticky top-0 z-40 hidden h-[68px] items-center gap-3 border-b border-border/60 bg-white/80 px-6 backdrop-blur-xl lg:flex xl:px-8 dark:bg-card/80">
            <div className="relative mx-auto w-full max-w-[360px] lg:mr-auto lg:ml-[7%] xl:ml-[12%]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search products"
                placeholder="Search products..."
                className="h-10 rounded-full border-transparent bg-[#f2f5fb] pr-4 pl-10 text-[13px] text-foreground shadow-none placeholder:text-muted-foreground/80 focus-visible:border-brand/40 focus-visible:bg-white focus-visible:ring-brand/15 dark:bg-muted/50 dark:focus-visible:bg-muted"
              />
            </div>

            <button
              type="button"
              aria-label={
                notificationCount > 0
                  ? `Notifications, ${notificationCount} unread`
                  : "Notifications"
              }
              onClick={handleBellClick}
              className="relative grid size-9 shrink-0 place-items-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Bell className="size-[19px]" />
              {notificationCount > 0 ? (
                <span className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] leading-none font-bold text-white shadow-sm">
                  {badgeText}
                </span>
              ) : null}
            </button>

            <Link
              href={avatarHref}
              aria-label="Open profile"
              className="shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <UserAvatar user={user} className="size-9 ring-2 ring-brand/20" />
            </Link>
          </header>

          {/* Page content */}
          <main className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
