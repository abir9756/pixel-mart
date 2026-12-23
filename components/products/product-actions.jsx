"use client"

// ---------------------------------------------------------------------------
// Buy / Add to cart buttons on the product details page.
//
// Cart and checkout are not implemented yet, so both buttons give instant
// toast feedback instead of silently doing nothing (or navigating to a dead
// route). They can later call the real cart API.
// ---------------------------------------------------------------------------
import { ShoppingCart, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function ProductActions({ productName }) {
  function handleAddToCart() {
    toast.add({
      title: "Added to cart",
      description: `${productName} is in your cart preview. Checkout is coming soon.`,
      type: "success",
    })
  }

  function handleBuyNow() {
    toast.add({
      title: "Checkout coming soon",
      description: `Buying ${productName} will be enabled as soon as checkout launches.`,
      type: "info",
    })
  }

  return (
    <div className="mt-6 flex flex-col gap-2 sm:flex-row">
      <Button
        type="button"
        onClick={handleBuyNow}
        className="h-11 flex-1 rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/25 hover:bg-brand/90"
      >
        <Zap className="size-4" />
        Buy Now
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={handleAddToCart}
        className="h-11 flex-1 rounded-full text-sm font-semibold"
      >
        <ShoppingCart className="size-4" />
        Add to Cart
      </Button>
    </div>
  )
}
