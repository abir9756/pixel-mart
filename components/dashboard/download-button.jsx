"use client"

// ---------------------------------------------------------------------------
// Download button used on the buyer overview, order details and lists.
//
// Clicking it calls POST /api/buyer/downloads. The server verifies the order
// belongs to the signed-in buyer and is paid + completed, then records the
// item's lastAccessedAt. `router.refresh()` updates "Recently Accessed
// Downloads" on the overview.
// ---------------------------------------------------------------------------
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Download, Loader2 } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function DownloadButton({
  orderNumber,
  productSlug,
  productName,
  label = "Download",
  variant = "outline",
  className,
}) {
  const router = useRouter()
  const [state, setState] = useState("idle")
  const resetTimer = useRef(null)

  async function handleDownload() {
    if (state === "loading") return

    setState("loading")

    try {
      const response = await fetch("/api/buyer/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, productSlug }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.add({
          title: "Download unavailable",
          description:
            data.error || "Could not start this download. Please try again.",
          type: "error",
        })
        setState("idle")
        return
      }

      toast.add({
        title: "Download started",
        description: `${productName || "Your file"} is ready to download.`,
        type: "success",
      })
      setState("done")
      router.refresh()

      if (resetTimer.current) clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setState("idle"), 1800)
    } catch {
      toast.add({
        title: "Download unavailable",
        description:
          "Could not reach the server. Please check your connection.",
        type: "error",
      })
      setState("idle")
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={handleDownload}
      disabled={state === "loading"}
      aria-label={`${label} ${productName || "product"}`}
      className={cn(
        "h-8 rounded-full px-4 text-xs font-semibold",
        variant === "outline" &&
          "border-border bg-transparent text-foreground shadow-none hover:bg-muted",
        className
      )}
    >
      {state === "loading" ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : state === "done" ? (
        <Check className="size-3.5" />
      ) : (
        <Download className="size-3.5" />
      )}
      {state === "loading"
        ? "Starting..."
        : state === "done"
          ? "Downloaded"
          : label}
    </Button>
  )
}
