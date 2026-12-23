"use client"

// ---------------------------------------------------------------------------
// Sticky site header: logo, primary navigation, search, cart and auth actions.
//
// ROLE-AWARE AUTH BEHAVIOUR (home page navbar):
//   1. `authClient.useSession()` asks better-auth who is currently logged in.
//   2. If there is NO user -> show "Login" and "Register" like before.
//   3. If there IS a user -> show:
//        - a Dashboard link built from the user's role:
//            buyer  -> /dashboard/buyer
//            seller -> /dashboard/seller
//          (see getDashboardHref in lib/roles.js)
//        - the user's avatar (uploaded photo or initials fallback)
//        - an account menu with the user's name/email/role, Dashboard and
//          Sign out
//   4. The mobile menu shows the same role-aware options.
// ---------------------------------------------------------------------------
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react"
import { cn } from "cn"

import { Logo } from "@/components/logo"
import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { useSignOut } from "@/hooks/use-sign-out"
import { authClient } from "@/lib/auth-client"
import { navLinks } from "@/lib/home-data"
import {
  BUYER_ROLE,
  getDashboardHref,
  getRoleLabel,
  getUserRole,
} from "@/lib/roles"

// Highlight the nav pill for the current route. "/" only matches exactly so
// the Home pill isn't active on every page; other links also match nested
// routes. Product details pages (/products/...) belong to Explore Products.
function isNavLinkActive(href, pathname) {
  if (!href) return false
  if (href === "/") return pathname === "/"
  if (pathname === href || pathname.startsWith(`${href}/`)) return true
  if (
    href === "/explore" &&
    (pathname === "/products" || pathname.startsWith("/products/"))
  ) {
    return true
  }
  return false
}

// Tiny "loading" placeholder shown while the session request is in flight so
// the Login/Register buttons don't flash for logged-in users.
function AuthActionsSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="h-9 w-28 animate-pulse rounded-full bg-muted" />
      <span className="size-9 animate-pulse rounded-full bg-muted" />
    </div>
  )
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  // Current route, used to highlight the matching nav link pill.
  const pathname = usePathname()

  // --- Logged-in user + role-aware dashboard details ----------------------
  // `sessionData` looks like { session, user } when a user is logged in.
  const { data: sessionData, isPending: isSessionLoading } =
    authClient.useSession()
  const user = sessionData?.user ?? null
  const role = user ? getUserRole(user) : null
  const roleLabel = user ? getRoleLabel(role) : ""
  const dashboardHref = user ? getDashboardHref(role) : "/login"
  const firstName =
    String(user?.name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)[0] || "Account"

  // Shared sign-out action (clears the session + returns to home).
  const { signOut, isSigningOut } = useSignOut()

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Logo />

        {/* Desktop navigation */}
        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={
                isNavLinkActive(link.href, pathname) ? "page" : undefined
              }
              className={cn(
                "flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                isNavLinkActive(link.href, pathname)
                  ? "bg-ink text-ink-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {link.label}
              {link.hasDropdown && <ChevronDown className="size-3.5" />}
            </Link>
          ))}
        </nav>

        {/* Desktop actions: search, cart, auth / dashboard + avatar */}
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <div className="relative w-40 lg:w-44 xl:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search products"
              placeholder="Search products..."
              className="h-9 rounded-full border-border bg-muted/50 pr-3 pl-9 text-sm dark:bg-muted/30"
            />
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Shopping cart"
            className="relative size-9 rounded-full"
          >
            <ShoppingCart className="size-5" />
            {/* Cart count badge (static for now). */}
            <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
              0
            </span>
          </Button>

          {isSessionLoading ? (
            <AuthActionsSkeleton />
          ) : user ? (
            /* ---------------- LOGGED IN: Dashboard + avatar menu ---------------- */
            <>
              {/* Role-aware dashboard link: buyer -> /dashboard/buyer,
                  seller -> /dashboard/seller. */}
              <Link
                href={dashboardHref}
                title={`${roleLabel} Dashboard`}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-9 gap-1.5 rounded-full px-3.5 text-xs font-semibold xl:px-4 xl:text-sm"
                )}
              >
                <LayoutDashboard className="size-4" />
                <span className="hidden xl:inline">Dashboard</span>
                <span className="xl:hidden">Dashboard</span>
              </Link>

              {/* Avatar button opens the account menu. */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  type="button"
                  aria-label="Open account menu"
                  className="flex h-10 items-center gap-2 rounded-full p-0.5 pr-1.5 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <UserAvatar
                    user={user}
                    className="size-9 ring-2 ring-brand/25"
                  />
                  <span className="hidden max-w-[88px] truncate text-sm font-semibold text-foreground xl:inline">
                    {firstName}
                  </span>
                  <ChevronDown className="hidden size-3.5 text-muted-foreground xl:inline" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-64 p-1.5"
                >
                  {/* Account summary. Base UI's GroupLabel (DropdownMenuLabel)
                      must live inside a DropdownMenuGroup. */}
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-2 py-1.5 font-normal">
                      <span className="flex items-center gap-3">
                        <UserAvatar user={user} className="size-9" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {user.name || "PixelMart user"}
                          </span>
                          <span className="block truncate text-xs font-medium text-muted-foreground">
                            {user.email}
                          </span>
                        </span>
                      </span>
                    </DropdownMenuLabel>

                    <div className="px-2 pb-1.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          role === BUYER_ROLE
                            ? "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300"
                            : "border-brand/30 bg-brand/10 text-brand"
                        )}
                      >
                        {roleLabel} account
                      </Badge>
                    </div>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  {/* Role-aware dashboard shortcut */}
                  <DropdownMenuItem
                    render={<Link href={dashboardHref} />}
                    className="gap-2 px-2 py-1.5"
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {/* Sign out */}
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={isSigningOut}
                    onClick={handleSignOut}
                    className="gap-2 px-2 py-1.5"
                  >
                    {isSigningOut ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <LogOut className="size-4" />
                    )}
                    {isSigningOut ? "Signing out..." : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            /* ---------------- LOGGED OUT: Login + Register ---------------- */
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-9 rounded-full px-4"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants(),
                  "h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
                )}
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger + compact avatar */}
        <div className="ml-auto flex items-center gap-1.5 lg:hidden">
          {!isSessionLoading && user ? (
            <Link
              href={dashboardHref}
              aria-label={`Open ${roleLabel} dashboard`}
              className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
            >
              <UserAvatar user={user} className="size-8 ring-2 ring-brand/25" />
            </Link>
          ) : null}

          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="size-9 rounded-full"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="border-t border-border/60 bg-background px-4 py-4 lg:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search products"
              placeholder="Search products..."
              className="h-10 rounded-full bg-muted/50 pr-3 pl-9"
            />
          </div>

          <nav className="mt-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                aria-current={
                  isNavLinkActive(link.href, pathname) ? "page" : undefined
                }
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  isNavLinkActive(link.href, pathname)
                    ? "bg-ink text-ink-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile auth section: avatar + dashboard or login/register */}
          {isSessionLoading ? (
            <div className="mt-3 flex gap-2" aria-hidden="true">
              <span className="h-10 flex-1 animate-pulse rounded-full bg-muted" />
              <span className="h-10 flex-1 animate-pulse rounded-full bg-muted" />
            </div>
          ) : user ? (
            <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-3">
                <UserAvatar user={user} className="size-10" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.name || "PixelMart user"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "ml-auto shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    role === BUYER_ROLE
                      ? "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300"
                      : "border-brand/30 bg-brand/10 text-brand"
                  )}
                >
                  {roleLabel}
                </Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  href={dashboardHref}
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants(),
                    "h-10 rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
                  )}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="h-10 rounded-full"
                >
                  {isSigningOut ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <LogOut className="size-4" />
                  )}
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex gap-2">
              <Link
                href="/login"
                onClick={closeMenu}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 flex-1 rounded-full"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className={cn(
                  buttonVariants(),
                  "h-10 flex-1 rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
                )}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
