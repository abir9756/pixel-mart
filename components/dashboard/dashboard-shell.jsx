"use client"

// ---------------------------------------------------------------------------
// Shared dashboard frame for both roles.
//
// What is role-aware here:
//   - Sidebar links come from `dashboardNavByRole[role]` in lib/dashboard-data.js
//   - The account card shows the logged-in user's avatar, name, email and role
//   - The role badge switches between Buyer and Seller styling
//
// The parent Server Component (app/dashboard/layout.jsx) already checked the
// session, so `user` is always a logged-in user by the time this renders.
// ---------------------------------------------------------------------------
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Loader2, LogOut, Menu, X } from "lucide-react"

import { Logo } from "@/components/logo"
import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "cn"
import { useSignOut } from "@/hooks/use-sign-out"
import { dashboardNavByRole } from "@/lib/dashboard-data"
import {
  getDashboardHref,
  getRoleLabel,
  getUserRole,
  SELLER_ROLE,
} from "@/lib/roles"

// Small role pill shown beside the account details.
function RoleBadge({ role, className }) {
  const roleLabel = getRoleLabel(role)

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        role === SELLER_ROLE
          ? "border-brand/30 bg-brand/10 text-brand"
          : "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300",
        className
      )}
    >
      {roleLabel} account
    </Badge>
  )
}

// Sidebar / mobile menu navigation links.
function DashboardNav({ items, pathname, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon
        // `isActive` marks the Overview link; hash links scroll to sections.
        const isActive = !item.href.includes("#") && item.href === pathname

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-ink text-ink-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

// Account card shown at the bottom of the sidebar and in the mobile menu.
function DashboardAccount({ user, role, roleLabel, onSignOut, isSigningOut }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/40 p-3">
      <div className="flex items-center gap-3">
        <UserAvatar user={user} className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.name || "PixelMart user"}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <RoleBadge role={role} />
        <span className="truncate text-[11px] text-muted-foreground">
          {roleLabel} access
        </span>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onSignOut}
        disabled={isSigningOut}
        className="mt-3 h-9 w-full rounded-full text-xs font-semibold"
      >
        {isSigningOut ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <LogOut className="size-3.5" />
        )}
        {isSigningOut ? "Signing out..." : "Sign out"}
      </Button>
    </div>
  )
}

export function DashboardShell({ user, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()

  // Resolve the user's role once; every role-aware piece below reads from it.
  const role = getUserRole(user)
  const roleLabel = getRoleLabel(role)
  const dashboardHref = getDashboardHref(role)
  const navItems = dashboardNavByRole[role] ?? dashboardNavByRole.buyer

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-svh flex-col border-r border-border bg-card lg:flex">
          <div className="px-5 py-5">
            <Logo
              imageClassName="h-8"
              wordmarkClassName="text-[20px]"
              className="gap-2"
            />
            <div className="mt-4 flex items-center gap-2">
              <RoleBadge role={role} />
              <span className="text-[11px] text-muted-foreground">
                Dashboard
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-1">
            <DashboardNav items={navItems} pathname={pathname} />
          </div>

          <div className="p-3">
            <DashboardAccount
              user={user}
              role={role}
              roleLabel={roleLabel}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
            />
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-xl lg:hidden">
            <Logo
              imageClassName="h-8"
              wordmarkClassName="text-[19px]"
              className="gap-2"
            />

            <div className="ml-auto flex items-center gap-2">
              <Link
                href={dashboardHref}
                aria-label={`${roleLabel} dashboard`}
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <UserAvatar
                  user={user}
                  className="size-8 ring-2 ring-brand/25"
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

          {/* Mobile dropdown menu */}
          {menuOpen ? (
            <div className="border-b border-border bg-card px-4 py-4 lg:hidden">
              <DashboardNav
                items={navItems}
                pathname={pathname}
                onNavigate={() => setMenuOpen(false)}
              />
              <div className="mt-4">
                <DashboardAccount
                  user={user}
                  role={role}
                  roleLabel={roleLabel}
                  onSignOut={handleSignOut}
                  isSigningOut={isSigningOut}
                />
              </div>
            </div>
          ) : null}

          {/* Page content (buyer or seller overview) */}
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
