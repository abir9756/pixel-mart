// Hero: headline, marketplace search, primary CTA, social proof and the
// supplied PixelMart illustration (public/images/pixelmart-hero.png).
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { heroAvatars } from "@/lib/home-data"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#f8f8fe] dark:bg-background">
      {/* Soft orange glows behind the copy, echoing the illustration. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-orange-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 size-72 rounded-full bg-orange-100/50 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-12 sm:px-6 lg:grid-cols-[1.1fr_1.05fr] lg:gap-6 lg:px-8 lg:pt-14 lg:pb-16">
        {/* Copy + search + CTA */}
        <div className="max-w-[620px] min-w-0">
          {/* Eyebrow with the small orange rule from the design. */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-brand">
              Digital Marketplace
            </span>
            <span className="h-px w-10 bg-brand/50" />
          </div>

          <h1 className="mt-4 text-4xl leading-[1.04] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[56px]">
            Discover. Download.
            <br />
            <span className="text-brand">Create</span> More.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Premium digital products for creators, developers and dreamers — all
            in one place.
          </p>

          {/* Marketplace search pill */}
          <div className="mt-6 flex max-w-lg items-center gap-2 rounded-full border border-border bg-background p-1.5 shadow-lg shadow-ink/5">
            <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search the marketplace"
              placeholder="Search by product name, creator, software..."
              className="h-9 flex-1 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <Button className="h-10 shrink-0 rounded-full bg-brand px-6 text-brand-foreground hover:bg-brand/90">
              Search
            </Button>
          </div>

          {/* Primary CTA + trust indicator */}
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Link
              href="/explore"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 rounded-full bg-ink px-6 text-ink-foreground hover:bg-ink/90"
              )}
            >
              Explore Products
              <ArrowRight className="size-4" />
            </Link>

            <div className="flex items-center gap-3">
              <AvatarGroup>
                {heroAvatars.map((person) => (
                  <Avatar
                    key={person.name}
                    className="size-8 ring-2 ring-[#f8f8fe] dark:ring-background"
                  >
                    <AvatarFallback
                      className={cn(
                        "bg-linear-to-br text-[10px] font-bold text-white",
                        person.gradient
                      )}
                    >
                      {person.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
              <span className="text-sm text-muted-foreground">
                Trusted by{" "}
                <span className="font-semibold text-foreground">100K+</span>{" "}
                users
              </span>
            </div>
          </div>
        </div>

        {/* Product illustration. The PNG already has a #f8f8fe background, so
            it blends into the section on light mode. */}
        <div className="relative min-w-0 dark:overflow-hidden dark:rounded-[2rem] dark:ring-1 dark:ring-white/10">
          <Image
            src="/images/pixelmart-hero.png"
            alt="PixelMart digital products on a laptop surrounded by creative app icons"
            width={1672}
            height={941}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-auto w-full max-w-full select-none"
          />
        </div>
      </div>
    </section>
  )
}
