// Left dark marketing panel shown next to the auth cards: PixelMart logo,
// headline, the supplied laptop illustration and three trust points.
import Image from "next/image"
import { ShieldCheck, Store, Zap } from "lucide-react"

import { Logo } from "@/components/logo"

// Bottom trust row (icons + short labels).
const trustPoints = [
  { title: "Secure Purchases", icon: ShieldCheck },
  { title: "Instant Downloads", icon: Zap },
  { title: "Creator Friendly", icon: Store },
]

export function AuthBrandPanel() {
  return (
    <aside className="relative flex h-full flex-col overflow-hidden rounded-[22px] bg-[#0e1c3a] p-5 text-white sm:p-6 lg:p-5 xl:p-7">
      {/* Soft orange/navy glows for depth. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 size-64 rounded-full bg-brand/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -bottom-24 size-64 rounded-full bg-sky-500/10 blur-3xl"
      />

      <div className="relative">
        <Logo inverted imageClassName="h-10" wordmarkClassName="text-[22px]" />
      </div>

      {/* Headline + supporting copy */}
      <div className="relative mt-7 xl:mt-9">
        <h1 className="text-[26px] leading-[1.14] font-extrabold tracking-tight sm:text-[28px] lg:text-[clamp(24px,2.3vw,34px)]">
          Discover, Buy &amp; Sell
          <br />
          Premium Digital
          <br />
          <span className="text-brand">Resources</span>
        </h1>
        <p className="mt-3 max-w-[270px] text-[13px] leading-relaxed text-white/70">
          Templates, UI Kits, Graphics, Code, Fonts, Designs and more.
        </p>
      </div>

      {/* Illustration: the supplied hero image cropped to the laptop/plant/icons. */}
      <div className="relative my-5 flex flex-1 items-center justify-center">
        <div className="w-full max-w-[400px] overflow-hidden rounded-2xl bg-[#f8f8fe] shadow-2xl ring-1 shadow-black/40 ring-white/10">
          <Image
            src="/images/pixelmart-hero.png"
            alt="PixelMart digital assets on a laptop surrounded by creative app icons"
            width={1672}
            height={941}
            priority
            sizes="(min-width: 1024px) 32vw, 80vw"
            className="aspect-[4/3] w-full object-cover object-[85%_50%] select-none"
          />
        </div>
      </div>

      {/* Trust points */}
      <div className="relative grid grid-cols-3 divide-x divide-white/15">
        {trustPoints.map((point) => {
          const Icon = point.icon

          return (
            <div
              key={point.title}
              className="flex flex-col items-center gap-1.5 px-2 text-center"
            >
              <Icon className="size-6 text-brand" strokeWidth={1.7} />
              <span className="text-[11px] leading-tight font-semibold text-white/90">
                {point.title}
              </span>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
