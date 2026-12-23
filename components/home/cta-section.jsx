// Final conversion banner: dark navy strip with a rocket badge, short pitch
// and the "Get Started Free" CTA.
import { ArrowRight, Rocket } from "lucide-react"

import { Button } from "@/components/ui/button"

export function CtaSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 pb-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-8 text-ink-foreground sm:px-10">
        {/* Decorative rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-20 size-56 rounded-full border border-white/10"
        />

        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {/* Rocket badge */}
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">
              <Rocket className="size-7" />
            </span>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Ready to Start Your Journey?
              </h2>
              <p className="mt-1 text-sm text-white/70">
                Join thousands of creators and customers on PixelMart today!
              </p>
            </div>
          </div>

          <Button className="h-11 shrink-0 rounded-full bg-brand px-6 text-brand-foreground hover:bg-brand/90">
            Get Started Free
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
