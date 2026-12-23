// Shared section header: bold title, optional subtitle and a "View All" link.
// Keeping it in one component keeps the rhythm of every home section identical.
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function SectionHeading({
  title,
  subtitle,
  action = "View All",
  href = "/explore",
  icon,
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground md:text-[28px]">
          {icon}
          {title}
        </h2>
        {/* Short orange accent rule used under every section title. */}
        <span className="mt-2 block h-0.5 w-9 rounded-full bg-brand" />
        {subtitle && (
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {action && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand"
        >
          {action}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
