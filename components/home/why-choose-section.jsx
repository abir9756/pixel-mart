// "Why Choose PixelMart?" band: intro copy, four trust points and a dark
// seller call-to-action panel on the right.
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { whyChooseFeatures } from "@/lib/home-data"

export function WhyChooseSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-border bg-muted/60 lg:grid-cols-[1.2fr_2.45fr_1.1fr]">
        {/* Intro */}
        <div className="flex flex-col justify-center p-6 lg:p-6">
          <h2 className="text-xl font-extrabold tracking-tight text-foreground">
            Why Choose PixelMart?
          </h2>
          <span className="mt-2 block h-0.5 w-9 rounded-full bg-brand" />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            A better marketplace for digital creators and buyers.
          </p>
        </div>

        {/* Four benefits */}
        <div className="grid grid-cols-2 border-t border-border sm:grid-cols-4 sm:divide-x sm:divide-border lg:border-t-0 lg:border-l">
          {whyChooseFeatures.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="flex flex-col items-center gap-1.5 px-2.5 py-5 text-center"
              >
                <span className="grid size-10 place-items-center rounded-full bg-background text-brand shadow-sm">
                  <Icon className="size-5" />
                </span>
                <span className="mt-1 text-sm font-semibold text-foreground">
                  {feature.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {feature.description}
                </span>
              </div>
            )
          })}
        </div>

        {/* Seller CTA */}
        <div className="p-3">
          <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground">
            {/* Decorative ring */}
            <div
              aria-hidden="true"
              className="absolute -top-8 -right-8 size-28 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-2 -bottom-10 size-24 rounded-full border border-white/10"
            />

            <Button className="relative h-10 w-fit rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90">
              Start Selling Today
              <ArrowRight className="size-4" />
            </Button>
            <p className="relative mt-3 text-xs text-white/70">
              Turn your creativity into income.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
