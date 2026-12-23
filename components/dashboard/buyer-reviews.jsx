"use client"

// ---------------------------------------------------------------------------
// My Reviews (/dashboard/buyer/reviews).
//
// Real CRUD backed by /api/buyer/reviews:
//   - Write a Review: only products from completed purchases that have not
//     been reviewed yet are offered. The server re-checks eligibility.
//   - Edit: rating + comment of the buyer's own review.
//   - Delete: confirmation dialog, then removes the buyer's own review.
// After each mutation router.refresh() re-queries MongoDB on the server.
// ---------------------------------------------------------------------------
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  CircleAlert,
  Loader2,
  Pencil,
  PencilLine,
  Send,
  Star,
  Trash2,
} from "lucide-react"
import { cn } from "cn"

import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { PROFILE_LIMITS, REVIEW_LIMITS } from "@/lib/buyer-constants"

function ProductThumb({ src, name, className }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={cn("size-full object-cover", className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-full place-items-center bg-linear-to-br from-brand/20 to-ink/10 text-xs font-bold text-ink"
    >
      {String(name ?? "PM")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  )
}

function StarRow({ rating, size = "size-3.5" }) {
  const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)))
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            size,
            star <= value
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-muted-foreground/35"
          )}
        />
      ))}
    </span>
  )
}

export function BuyerReviews({ reviews, reviewable }) {
  const router = useRouter()

  // Create / edit dialog
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [editingReview, setEditingReview] = useState(null)
  const [productSlug, setProductSlug] = useState("")
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState("")
  const [formError, setFormError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const displayRating = hoverRating || rating
  const selectedProduct = reviewable.find(
    (product) => product.productSlug === productSlug
  )

  function openCreateDialog() {
    setEditingReview(null)
    setProductSlug(reviewable[0]?.productSlug ?? "")
    setRating(5)
    setHoverRating(0)
    setComment("")
    setFormError("")
    setReviewDialogOpen(true)
  }

  function openEditDialog(review) {
    setEditingReview(review)
    setProductSlug(review.productSlug)
    setRating(review.rating)
    setHoverRating(0)
    setComment(review.comment)
    setFormError("")
    setReviewDialogOpen(true)
  }

  function handleReviewDialogChange(open) {
    if (isSaving) return
    setReviewDialogOpen(open)
    if (!open) {
      setFormError("")
      setHoverRating(0)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    if (!editingReview && !productSlug) {
      setFormError("Please choose a product to review.")
      return
    }

    const trimmedComment = comment.trim()
    if (trimmedComment.length < REVIEW_LIMITS.MIN_COMMENT) {
      setFormError(
        `Please write at least ${REVIEW_LIMITS.MIN_COMMENT} characters in your review.`
      )
      return
    }
    if (trimmedComment.length > REVIEW_LIMITS.MAX_COMMENT) {
      setFormError(
        `Your review must be ${REVIEW_LIMITS.MAX_COMMENT} characters or fewer.`
      )
      return
    }

    setFormError("")
    setIsSaving(true)

    try {
      const endpoint = editingReview
        ? `/api/buyer/reviews/${encodeURIComponent(editingReview.id)}`
        : "/api/buyer/reviews"
      const payload = editingReview
        ? { rating, comment: trimmedComment }
        : { productSlug, rating, comment: trimmedComment }

      const response = await fetch(endpoint, {
        method: editingReview ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const message =
          data.error || "Could not save your review. Please try again."
        setFormError(message)
        toast.add({
          title: editingReview ? "Update failed" : "Could not publish review",
          description: message,
          type: "error",
        })
        return
      }

      toast.add({
        title: editingReview ? "Review updated" : "Review published",
        description: editingReview
          ? "Your changes have been saved."
          : `Thanks for reviewing ${selectedProduct?.name || "this product"}!`,
        type: "success",
      })
      setReviewDialogOpen(false)
      router.refresh()
    } catch {
      const message = "Could not reach the server. Please try again."
      setFormError(message)
      toast.add({
        title: "Could not save review",
        description: message,
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || isDeleting) return

    setIsDeleting(true)
    try {
      const response = await fetch(
        `/api/buyer/reviews/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      )
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.add({
          title: "Delete failed",
          description: data.error || "Could not delete this review.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Review deleted",
        description: `${deleteTarget.productName} was removed from your reviews.`,
        type: "success",
      })
      setDeleteTarget(null)
      router.refresh()
    } catch {
      toast.add({
        title: "Delete failed",
        description: "Could not reach the server. Please try again.",
        type: "error",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const showEmptyReviewable = !editingReview && reviewable.length === 0

  return (
    <div>
      <DashboardPageHeader
        title="My Reviews"
        description="Share your feedback on products you've purchased."
        actions={
          <Button
            type="button"
            onClick={openCreateDialog}
            className="h-9 rounded-full bg-brand px-4 text-xs font-semibold text-white shadow-sm shadow-brand/25 hover:bg-brand/90"
          >
            <PencilLine className="size-3.5" />
            Write a Review
          </Button>
        }
      />

      <section
        aria-label="Your reviews"
        className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]"
      >
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">
              <Star className="size-7" />
            </span>
            <h2 className="mt-4 text-base font-bold text-foreground">
              No reviews yet
            </h2>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {reviewable.length > 0
                ? "You have purchased products ready for feedback. Write your first review to help other creators."
                : "Once you complete a purchase, you can review the product and share your experience."}
            </p>
            <Button
              type="button"
              onClick={openCreateDialog}
              className="mt-5 h-9 rounded-full bg-brand px-5 text-xs font-semibold text-white hover:bg-brand/90"
            >
              <PencilLine className="size-3.5" />
              Write a Review
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border/70">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
              >
                {/* Product thumbnail */}
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
                  <ProductThumb
                    src={review.productThumbnail}
                    name={review.productName}
                  />
                </div>

                {/* Review content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-foreground">
                        {review.productName}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StarRow rating={review.rating} />
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          {review.rating}.0
                        </span>
                        {review.isEdited ? (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            Edited
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11.5px] text-muted-foreground">
                      {review.dateLabel}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">
                    {review.comment}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(review)}
                    className="h-8 rounded-lg border-sky-200 bg-transparent px-3.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 dark:border-sky-500/25 dark:text-sky-300 dark:hover:bg-sky-500/10"
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTarget(review)}
                    className="h-8 rounded-lg border-rose-200 bg-transparent px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/25 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------------- Create / edit review dialog ---------------- */}
      <Dialog open={reviewDialogOpen} onOpenChange={handleReviewDialogChange}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
          <div className="border-b border-border/70 px-5 py-4 pr-12">
            <DialogTitle className="text-base font-bold text-foreground">
              {editingReview ? "Edit Review" : "Write a Review"}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">
              {editingReview
                ? "Update your rating and feedback for this product."
                : "Share your experience with a product you've purchased."}
            </DialogDescription>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 px-5 py-4">
              {editingReview ? (
                <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                    <ProductThumb
                      src={editingReview.productThumbnail}
                      name={editingReview.productName}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-foreground">
                      {editingReview.productName}
                    </p>
                    <p className="truncate text-[11.5px] text-muted-foreground">
                      {editingReview.productCategory || "Digital product"}
                    </p>
                  </div>
                </div>
              ) : showEmptyReviewable ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/25 px-4 py-5 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    No products available to review
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Only products from completed purchases that you haven&apos;t
                    reviewed yet can be reviewed. Buy and complete an order to
                    unlock more reviews.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="review-product"
                    className="text-xs font-semibold text-foreground"
                  >
                    Product <span className="text-rose-500">*</span>
                  </Label>
                  <div className="relative">
                    <select
                      id="review-product"
                      name="productSlug"
                      value={productSlug}
                      onChange={(event) => {
                        setProductSlug(event.target.value)
                        setFormError("")
                      }}
                      className="h-10 w-full appearance-none rounded-xl border border-input bg-background px-3 pr-9 text-[13px] font-medium text-foreground transition-colors outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15 dark:bg-input/30"
                    >
                      {reviewable.map((product) => (
                        <option
                          key={product.productSlug}
                          value={product.productSlug}
                        >
                          {product.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  {selectedProduct ? (
                    <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-muted/40 p-2">
                      <div className="h-9 w-12 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
                        <ProductThumb
                          src={selectedProduct.thumbnail}
                          name={selectedProduct.name}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {selectedProduct.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {selectedProduct.category} · Purchased{" "}
                          {selectedProduct.purchasedAtLabel}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Star rating */}
              <fieldset disabled={showEmptyReviewable || isSaving}>
                <legend className="mb-1.5 text-xs font-semibold text-foreground">
                  Rating <span className="text-rose-500">*</span>
                </legend>
                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Star rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      aria-pressed={rating === star}
                      disabled={showEmptyReviewable || isSaving}
                      onClick={() => {
                        setRating(star)
                        setFormError("")
                      }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="rounded-lg p-1 transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                    >
                      <Star
                        className={cn(
                          "size-7 transition-colors",
                          star <= displayRating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-transparent text-muted-foreground/35"
                        )}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">
                    {rating} out of 5
                  </span>
                </div>
              </fieldset>

              {/* Comment */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="review-comment"
                    className="text-xs font-semibold text-foreground"
                  >
                    Your Review <span className="text-rose-500">*</span>
                  </Label>
                  <span className="text-[10.5px] text-muted-foreground">
                    {comment.trim().length}/{REVIEW_LIMITS.MAX_COMMENT}
                  </span>
                </div>
                <Textarea
                  id="review-comment"
                  name="comment"
                  rows={4}
                  maxLength={REVIEW_LIMITS.MAX_COMMENT}
                  disabled={showEmptyReviewable || isSaving}
                  placeholder="What did you like about this product? How did you use it?"
                  value={comment}
                  onChange={(event) => {
                    setComment(event.target.value)
                    setFormError("")
                  }}
                  className="min-h-[104px] resize-y rounded-xl border-input bg-background px-3 py-2.5 text-[13px] leading-relaxed focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
              </div>

              {formError ? (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] leading-snug text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  <CircleAlert className="mt-px size-3.5 shrink-0" />
                  {formError}
                </p>
              ) : null}
            </div>

            <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t border-border/70 bg-muted/30 px-5 py-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleReviewDialogChange(false)}
                disabled={isSaving}
                className="h-9 rounded-full px-4 text-xs font-semibold"
              >
                Cancel
              </Button>
              {!showEmptyReviewable ? (
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 rounded-full bg-brand px-5 text-xs font-semibold text-white hover:bg-brand/90"
                >
                  {isSaving ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                  {isSaving
                    ? "Saving..."
                    : editingReview
                      ? "Update Review"
                      : "Publish Review"}
                </Button>
              ) : null}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ---------------- Delete confirmation dialog ---------------- */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (isDeleting) return
          if (!open) setDeleteTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <span className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
              <Trash2 className="size-5" />
            </span>
            <DialogTitle className="text-base font-bold text-foreground">
              Delete this review?
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed">
              This will permanently remove your review for{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.productName}
              </span>
              . You can write a new review later as long as you still own the
              product.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t border-border/70 bg-muted/30 px-4 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="h-9 rounded-full px-4 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-9 rounded-full bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700"
            >
              {isDeleting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
              {isDeleting ? "Deleting..." : "Delete Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
