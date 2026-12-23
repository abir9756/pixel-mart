// Hero: headline, marketplace search, primary CTA and social proof laid over
// the supplied PixelMart illustration (public/images/pixelmart-hero.png).
//
// The artwork is now the full-bleed background of the whole hero section:
//   - Left side of the picture = soft lavender empty space where the copy sits.
//   - Right side = laptop / plant / app icons, left uncovered on desktop.
//   - Because the picture is always light, the hero pins light-theme colors
//     (navy text, white search pill, etc.) in dark mode too, the same way the
//     auth cards do, so the copy stays readable on top of the image.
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
    <section className="relative isolate flex min-h-[540px] items-center overflow-hidden bg-[#f8f8fe] text-ink lg:min-h-[560px] xl:min-h-[620px]">
      {/* Full-bleed hero picture covering the entire section background.
          Desktop: centered so it fills the hero edge to edge.
          Mobile/tablet: shifted toward the illustration on the right while
          the copy sits on top of it. */}
      <Image
        src="/images/pixelmart-hero.png"
        alt="PixelMart digital products on a laptop surrounded by creative app icons"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none -z-20 object-cover object-[72%_center] select-none lg:object-center"
      />

      {/* Legibility wash over the picture:
          - Small screens: a soft lavender veil (stronger at the top) so the
            copy stays readable while the illustration still shows through.
          - Large screens: lavender behind the copy fading to transparent
            before the illustration so the laptop, plant and icons stay crisp. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-[#f8f8fe] via-[#f8f8fe]/85 to-[#f8f8fe]/55 lg:bg-linear-to-r lg:from-[#f8f8fe] lg:from-10% lg:via-[#f8f8fe]/70 lg:via-30% lg:to-transparent lg:to-50%"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {/* Copy column: stays on the empty left side of the artwork. */}
        <div className="max-w-[560px] min-w-0 lg:max-w-[400px] xl:max-w-[480px]">
          {/* Eyebrow with the small orange rule from the design. */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-brand">
              Digital Marketplace
            </span>
            <span className="h-px w-10 bg-brand/50" />
          </div>

          <h1 className="mt-4 text-4xl leading-[1.04] font-extrabold tracking-tight text-ink sm:text-5xl">
            Discover. Download.
            <br />
            <span className="text-brand">Create</span> More.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/70">
            Premium digital products for creators, developers and dreamers — all
            in one place.
          </p>

          {/* Marketplace search pill (light pill on top of the artwork). */}
          <div className="mt-6 flex w-full items-center gap-2 rounded-full border border-ink/10 bg-white p-1.5 shadow-lg shadow-ink/5">
            <Search className="ml-2 size-5 shrink-0 text-ink/45" />
            <Input
              type="search"
              aria-label="Search the marketplace"
              placeholder="Search by product name, creator, software..."
              className="h-9 flex-1 border-0 bg-transparent px-1 text-sm text-ink shadow-none placeholder:text-ink/45 focus-visible:ring-0 dark:bg-transparent"
            />
            <Button className="h-10 shrink-0 rounded-full bg-brand px-6 text-brand-foreground hover:bg-brand/90">
              Search
            </Button>
          </div>

          {/* Primary CTA + trust indicator */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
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
                    className="size-8 ring-2 ring-[#f8f8fe]"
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
              <span className="text-sm text-ink/65">
                Trusted by <span className="font-semibold text-ink">100K+</span>{" "}
                users
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
