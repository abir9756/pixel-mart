// ---------------------------------------------------------------------------
// Explore page banner: short light hero above the catalog.
//
// Built from the two supplied PixelMart artwork layers:
//   - exploreProductPage-hero-down.png  full-bleed lavender/peach backdrop
//   - exploreProductPage-hero-up.png    laptop + floating product icons
//
// The artwork is always light, so this section pins light-theme colors (navy
// text on the pastel wash) even when the site is in dark mode — same approach
// as the home hero so the copy stays readable.
//
// The foreground PNG has a solid white background, so its wrapper is blended
// with `mix-blend-mode: multiply`: white pixels disappear into the pastel
// backdrop while the laptop, icons and their soft shadows stay intact.
// ---------------------------------------------------------------------------
import Image from "next/image"

export function ExploreHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-ink/5 bg-[#f9f8ff] text-ink">
      {/* Full-bleed pastel backdrop (arcs, peach circles, soft lavender wash).
          `object-cover` keeps the decorative shapes anchored to the right
          while cropping the empty top/bottom out on short, wide screens. */}
      <Image
        src="/images/exploreProductPage-hero-down.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none -z-20 object-cover object-center select-none"
      />

      {/* Laptop + floating icons anchored to the right. The wrapper is taller
          than the banner and dips slightly below it; the image's own white
          padding is invisible thanks to multiply blending, so the illustrated
          content sits optically inside the banner while the pastel backdrop
          stays visible through it. Hidden on phones so the copy gets the full
          width (the backdrop still carries the pastel mood there). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7%] -z-10 hidden h-[125%] mix-blend-multiply md:right-[2%] md:block lg:right-[6%] lg:-bottom-[9%] lg:h-[132%] xl:right-[10%]"
      >
        <Image
          src="/images/exploreProductPage-hero-up.png"
          alt=""
          width={1536}
          height={1024}
          priority
          sizes="(min-width: 1024px) 440px, 380px"
          className="h-full w-auto max-w-none select-none"
        />
      </div>

      {/* Copy */}
      <div className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-7">
        <div className="max-w-xl md:max-w-[50%] lg:max-w-[50%] xl:max-w-[540px]">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold tracking-[0.18em] text-brand uppercase sm:text-xs">
              Explore Products
            </span>
            <span className="h-px w-9 bg-brand/60" />
          </div>

          <h1 className="mt-2 text-[32px] leading-[1.07] font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px] xl:text-[44px]">
            Find the Perfect
            <span className="block text-brand">Digital Products</span>
          </h1>

          <p className="mt-2.5 max-w-lg text-sm leading-relaxed font-medium text-ink/80">
            Discover premium digital products from talented creators worldwide.
          </p>
        </div>
      </div>
    </section>
  )
}
