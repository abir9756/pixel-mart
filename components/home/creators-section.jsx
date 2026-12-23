// Featured creators: avatar, name and product count for each top seller.
import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SectionHeading } from "@/components/home/section-heading"
import { featuredCreators } from "@/lib/home-data"

export function CreatorsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <SectionHeading
        title="Featured Creators"
        subtitle="Top creators in our marketplace"
        action="View All"
        href="/creators"
      />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {featuredCreators.map((creator) => (
          <div key={creator.name} className="flex items-center gap-3">
            {/* Initials stand in for profile photos. */}
            <Avatar className="size-16 shrink-0">
              <AvatarFallback
                className={cn(
                  "bg-linear-to-br text-base font-bold text-white",
                  creator.gradient
                )}
              >
                {creator.initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {creator.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {creator.products}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
