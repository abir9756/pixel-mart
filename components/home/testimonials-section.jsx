// Customer testimonials: review quote, star rating, author and the product
// they bought. Data lives in lib/home-data.js.
import { Star } from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SectionHeading } from "@/components/home/section-heading"
import { testimonials } from "@/lib/home-data"

export function TestimonialsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <SectionHeading
        title="What Our Customers Say"
        subtitle="Real feedback from our valued users"
        action="View All"
        href="/testimonials"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {testimonials.map((testimonial) => (
          <figure
            key={testimonial.name}
            className="flex flex-col rounded-2xl border border-border bg-card p-5"
          >
            {/* Author + rating */}
            <div className="flex items-center gap-3">
              <Avatar className="size-10 shrink-0">
                <AvatarFallback
                  className={cn(
                    "bg-linear-to-br text-xs font-bold text-white",
                    testimonial.gradient
                  )}
                >
                  {testimonial.initials}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {testimonial.name}
                </p>
                <div className="mt-1 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className="size-3 fill-amber-400 text-amber-400"
                    />
                  ))}
                  <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                    {testimonial.rating}
                  </span>
                </div>
              </div>
            </div>

            {/* Review text */}
            <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
              “{testimonial.quote}”
            </blockquote>

            {/* Product tag */}
            <figcaption className="mt-4 w-fit rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
              {testimonial.product}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
