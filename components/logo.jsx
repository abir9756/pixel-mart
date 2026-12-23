// Reusable PixelMart logo: the "P" mark from public/images/logo.png (trimmed
// to a transparent public/images/logo-mark.png) + two-tone wordmark.
// Wordmark colors follow the brand: "Pixel" is the page text color (white on
// dark panels, navy on light) and "Mart" is always brand orange.
import Image from "next/image"
import Link from "next/link"
import { cn } from "cn"

export function Logo({
  className,
  inverted = false,
  pixelClassName,
  wordmarkClassName,
  imageClassName,
}) {
  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className={cn("group inline-flex items-center gap-2", className)}
    >
      {/* Orange "P" mark extracted from public/images/logo.png. */}
      <Image
        src="/images/logo-mark.png"
        alt=""
        width={216}
        height={251}
        priority
        className={cn(
          "h-9 w-auto shrink-0 transition-transform duration-200 select-none group-hover:-rotate-6",
          imageClassName
        )}
      />

      {/* Wordmark: "Pixel" inherits the theme, "Mart" is brand orange. */}
      <span
        className={cn(
          "text-xl font-extrabold tracking-tight",
          wordmarkClassName
        )}
      >
        <span
          className={cn(
            inverted ? "text-white" : "text-foreground",
            pixelClassName
          )}
        >
          Pixel
        </span>
        <span className="text-brand">Mart</span>
      </span>
    </Link>
  )
}
