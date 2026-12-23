// Popular categories: six compact cards with a tinted icon tile and product
// count. The arrow moves right on hover to signal the link.
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"

import { categories } from "@/lib/home-data"
import { SectionHeading } from "@/components/home/section-heading"

export function CategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <SectionHeading
        title="Popular Categories"
        subtitle="Find exactly what you need"
        action="Browse All"
        href="/categories"
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {categories.map((category) => {
          const Icon = category.icon

          return (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group flex flex-col rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-ink/5"
            >
              {/* Tinted icon tile */}
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-xl",
                  category.tint
                )}
              >
                <Icon className="size-6" />
              </span>

              {/* Name + arrow */}
              <span className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {category.name}
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-brand" />
              </span>

              <span className="mt-0.5 text-xs text-muted-foreground">
                {category.count}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
