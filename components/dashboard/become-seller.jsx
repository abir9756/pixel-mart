// ---------------------------------------------------------------------------
// Become a Seller (/dashboard/buyer/become-seller).
//
// Guarded for Buyer accounts at the page level. The seller application flow is
// DESIGN ONLY for now: submitting simulates the Pending state in local state,
// and the admin review view shows how applications will be approved/rejected
// later. Nothing here writes to MongoDB or changes the account role yet.
//
// When the real workflow is wired up:
//   - POST /api/buyer/seller-application (multi-step store profile)
//   - GET  status -> Not submitted | Pending | Approved | Rejected
//   - Admin Dashboard -> Approve / Reject -> role Buyer -> Seller
// ---------------------------------------------------------------------------
"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock,
  Globe,
  Layers,
  Loader2,
  Lock,
  Mail,
  PackageCheck,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react"
import { cn } from "cn"

import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

const STORE_DESCRIPTION_MAX = 600
const EXPERIENCE_MAX = 400

const CATEGORY_OPTIONS = [
  "UI Kits & Templates",
  "Graphics & Icons",
  "Photos & Stock",
  "Themes & Code",
  "Fonts & Typography",
  "Courses & Guides",
  "Other",
]

const STATUS_META = {
  "not-submitted": {
    label: "Not submitted",
    tone: "border-white/15 bg-white/10 text-white/85",
    dot: "bg-white/50",
    hint: "Fill in your store details and submit an application for review.",
  },
  pending: {
    label: "Pending review",
    tone: "border-amber-300/30 bg-amber-400/15 text-amber-100",
    dot: "bg-amber-300",
    hint: "Your application is in the queue. An admin will review it soon.",
  },
  approved: {
    label: "Approved",
    tone: "border-emerald-300/30 bg-emerald-400/15 text-emerald-100",
    dot: "bg-emerald-300",
    hint: "You're approved! Your account role switches from Buyer to Seller.",
  },
  rejected: {
    label: "Rejected",
    tone: "border-rose-300/30 bg-rose-400/15 text-rose-100",
    dot: "bg-rose-300",
    hint: "Your application needs changes before it can be approved.",
  },
}

const STATUS_PREVIEW_ORDER = [
  "not-submitted",
  "pending",
  "approved",
  "rejected",
]

// Sample rows for the Admin review design preview (client-side only).
const SAMPLE_APPLICATIONS = [
  {
    id: "APP-2041",
    storeName: "PixelForge Studio",
    applicant: "Nusrat Jahan",
    email: "nusrat.jahan@example.com",
    submitted: "Dec 21, 2026",
    category: "UI Kits & Templates",
    description:
      "I design clean, conversion-focused UI kits and dashboard templates for SaaS founders and freelance developers.",
    portfolio: "pixelforge.example.com",
    products: "6 planned products",
    status: "pending",
  },
  {
    id: "APP-2040",
    storeName: "Lumen Type & Icons",
    applicant: "Tanvir Ahmed",
    email: "tanvir.ahmed@example.com",
    submitted: "Dec 20, 2026",
    category: "Graphics & Icons",
    description:
      "Independent icon designer with 4 years of experience building consistent, pixel-perfect icon families and brand kits.",
    portfolio: "lumen-type.example.com",
    products: "12 planned products",
    status: "pending",
  },
  {
    id: "APP-2038",
    storeName: "Frame & Focus Stock",
    applicant: "Maria Chowdhury",
    email: "maria.chowdhury@example.com",
    submitted: "Dec 18, 2026",
    category: "Photos & Stock",
    description:
      "Travel and lifestyle photographer licensing curated, high-resolution photo packs for brands and content creators.",
    portfolio: "framefocus.example.com",
    products: "8 planned products",
    status: "pending",
  },
]

function isValidOptionalUrl(value) {
  if (!value) return true
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(candidate)
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      Boolean(url.hostname) &&
      url.hostname.includes(".")
    )
  } catch {
    return false
  }
}

function FieldError({ children }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-1.5 text-[11.5px] leading-snug text-rose-600 dark:text-rose-300"
    >
      <CircleAlert className="mt-px size-3.5 shrink-0" />
      {children}
    </p>
  )
}

function StatusPill({ status, className }) {
  const meta = STATUS_META[status] ?? STATUS_META["not-submitted"]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap",
        meta.tone,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Buyer view: hero + application form + status sidebar
// ---------------------------------------------------------------------------
function BuyerApplicationView({
  applicant,
  status,
  setStatus,
  form,
  setForm,
  errors,
  setErrors,
  agree,
  setAgree,
  isSubmitting,
  onSubmit,
}) {
  const meta = STATUS_META[status]
  const formLocked = status === "pending" || status === "approved"
  const isRejected = status === "rejected"
  const disabled = formLocked || isSubmitting

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  // Timeline steps derived from the previewed status.
  const steps = [
    {
      title: "Account created",
      description: `Signed in as ${applicant.name || "a Buyer"}`,
      state: "done",
    },
    {
      title: "Application submitted",
      description:
        status === "not-submitted"
          ? "Store details not sent yet"
          : `Store name: ${form.storeName.trim() || "Your store"}`,
      state: status === "not-submitted" ? "todo" : "done",
    },
    {
      title: "Admin review",
      description:
        status === "pending"
          ? "An admin is checking your store details"
          : status === "rejected"
            ? "Changes requested by the admin"
            : status === "approved"
              ? "Application approved by the admin"
              : "Starts after you submit",
      state:
        status === "pending"
          ? "current"
          : status === "rejected"
            ? "error"
            : status === "approved"
              ? "done"
              : "todo",
    },
    {
      title: "Seller access unlocked",
      description:
        status === "approved"
          ? "Role updated from Buyer to Seller"
          : status === "rejected"
            ? "Seller tools stay locked until approval"
            : "After approval, your role changes to Seller",
      state: status === "approved" ? "done" : "todo",
    },
  ]

  return (
    <div className="space-y-5">
      {/* ---------------- Hero / status banner ---------------- */}
      <section
        aria-labelledby="become-seller-heading"
        className="relative overflow-hidden rounded-[22px] bg-ink text-white shadow-lg shadow-ink/15"
      >
        {/* Decorative brand glow + rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 right-10 hidden size-40 rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-20 hidden size-24 rounded-full border border-brand/40 lg:block"
        />

        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/15 px-3 py-1 text-[10.5px] font-bold tracking-wide text-orange-200 uppercase">
                <Sparkles className="size-3" />
                Seller program
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10.5px] font-semibold text-white/70">
                Design preview · not wired yet
              </span>
            </div>

            <h1
              id="become-seller-heading"
              className="mt-4 max-w-xl text-[26px] leading-[1.15] font-extrabold tracking-tight sm:text-[32px]"
            >
              Turn your digital products into{" "}
              <span className="text-brand">income.</span>
            </h1>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-white/65">
              Open your PixelMart storefront and reach buyers looking for UI
              kits, graphics, themes, photos and more. Submit an application and
              our admin team will review your store.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-white/70">
              <span className="inline-flex items-center gap-1.5">
                <PackageCheck className="size-3.5 text-brand" />
                Share your store profile once
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-brand" />
                Reviewed by an admin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Store className="size-3.5 text-brand" />
                Unlock the Seller Dashboard on approval
              </span>
            </div>
          </div>

          {/* Current status card */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-semibold tracking-wide text-white/50 uppercase">
                  Your application status
                </p>
                <div className="mt-2">
                  <StatusPill
                    status={status}
                    className="px-3.5 py-1.5 text-[12px]"
                  />
                </div>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
                {status === "approved" ? (
                  <BadgeCheck className="size-5" />
                ) : status === "rejected" ? (
                  <XCircle className="size-5" />
                ) : status === "pending" ? (
                  <Clock className="size-5" />
                ) : (
                  <Store className="size-5" />
                )}
              </span>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-white/65">
              {meta.hint}
            </p>

            {/* Design-only status switcher so every state can be previewed */}
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="text-[10px] font-semibold tracking-wide text-white/40 uppercase">
                Preview status
              </p>
              <div
                role="group"
                aria-label="Preview application status"
                className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
              >
                {STATUS_PREVIEW_ORDER.map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={status === key}
                    onClick={() => {
                      setStatus(key)
                      setErrors({})
                    }}
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-brand/40 focus-visible:outline-none",
                      status === key
                        ? "border-brand/60 bg-brand text-white shadow-sm shadow-brand/25"
                        : "border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {STATUS_META[key].label.replace(" review", "")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* ---------------- Application form ---------------- */}
        <section
          aria-labelledby="store-application-heading"
          className="rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
                <Building2 className="size-4" />
              </span>
              <div>
                <h2
                  id="store-application-heading"
                  className="text-[15px] font-bold text-foreground"
                >
                  Store Application
                </h2>
                <p className="text-[11.5px] text-muted-foreground">
                  Tell us about the store you want to open.
                </p>
              </div>
            </div>
            <StatusPill
              status={status}
              className="border-border bg-muted/60 text-foreground dark:border-border dark:bg-muted/60 dark:text-foreground"
            />
          </div>

          {/* State-specific notice */}
          {status === "pending" ? (
            <div className="mx-5 mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[12px] leading-relaxed text-amber-800 sm:mx-6 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
              <Clock className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-bold">Application pending.</strong> Your
                store details are locked while an admin reviews them. You will
                be notified with the decision, and Seller Dashboard features
                stay unavailable until then.
              </span>
            </div>
          ) : null}

          {status === "approved" ? (
            <div className="mx-5 mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[12px] leading-relaxed text-emerald-800 sm:mx-6 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-bold">Application approved.</strong>{" "}
                Once the real workflow is connected, your role changes from
                Buyer to Seller and the Seller Dashboard unlocks automatically.
                This is a design preview, so your role has not changed yet.
              </span>
            </div>
          ) : null}

          {status === "rejected" ? (
            <div className="mx-5 mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12px] leading-relaxed text-rose-800 sm:mx-6 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold">Application rejected</p>
                <p className="mt-0.5">
                  Reason: “Store description is too brief. Please add more
                  detail about the products you plan to sell and share a
                  portfolio link.”
                </p>
                <p className="mt-1 text-[11.5px] opacity-80">
                  You can update the details below and resubmit. Rejected
                  applications cannot access Seller Dashboard features.
                </p>
              </div>
            </div>
          ) : null}

          <form noValidate onSubmit={onSubmit} className="p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="store-name"
                    className="text-xs font-semibold text-foreground"
                  >
                    Store Name <span className="text-rose-500">*</span>
                  </Label>
                  <span className="text-[10.5px] text-muted-foreground">
                    {form.storeName.trim().length}/60
                  </span>
                </div>
                <Input
                  id="store-name"
                  name="storeName"
                  type="text"
                  autoComplete="organization"
                  maxLength={60}
                  required
                  disabled={disabled}
                  aria-invalid={Boolean(errors.storeName)}
                  value={form.storeName}
                  onChange={(event) =>
                    updateField("storeName", event.target.value)
                  }
                  placeholder="e.g. PixelForge Studio"
                  className="h-11 rounded-xl border-input bg-background text-[13px] font-medium shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
                {errors.storeName ? (
                  <FieldError>{errors.storeName}</FieldError>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    This is the name buyers will see on your storefront.
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="store-description"
                    className="text-xs font-semibold text-foreground"
                  >
                    Store Description <span className="text-rose-500">*</span>
                  </Label>
                  <span className="text-[10.5px] text-muted-foreground">
                    {form.storeDescription.trim().length}/
                    {STORE_DESCRIPTION_MAX}
                  </span>
                </div>
                <Textarea
                  id="store-description"
                  name="storeDescription"
                  rows={4}
                  maxLength={STORE_DESCRIPTION_MAX}
                  required
                  disabled={disabled}
                  aria-invalid={Boolean(errors.storeDescription)}
                  value={form.storeDescription}
                  onChange={(event) =>
                    updateField("storeDescription", event.target.value)
                  }
                  placeholder="What kind of digital products will you sell? What makes your store different?"
                  className="min-h-[108px] resize-y rounded-xl border-input bg-background px-3.5 py-2.5 text-[13px] leading-relaxed shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
                {errors.storeDescription ? (
                  <FieldError>{errors.storeDescription}</FieldError>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="store-phone"
                  className="text-xs font-semibold text-foreground"
                >
                  Phone Number <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="store-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  required
                  disabled={disabled}
                  aria-invalid={Boolean(errors.phone)}
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="+880 1712 345678"
                  className="h-11 rounded-xl border-input bg-background text-[13px] font-medium shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
                {errors.phone ? <FieldError>{errors.phone}</FieldError> : null}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="store-category"
                  className="text-xs font-semibold text-foreground"
                >
                  Main Product Category <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <select
                    id="store-category"
                    name="category"
                    required
                    disabled={disabled}
                    aria-invalid={Boolean(errors.category)}
                    value={form.category}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                    className="h-11 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-9 text-[13px] font-medium text-foreground transition-colors outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30"
                  >
                    <option value="">Choose a category</option>
                    {CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
                {errors.category ? (
                  <FieldError>{errors.category}</FieldError>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="store-portfolio"
                  className="text-xs font-semibold text-foreground"
                >
                  Portfolio / Store Link{" "}
                  <span className="text-[10.5px] font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="store-portfolio"
                    name="portfolio"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    disabled={disabled}
                    aria-invalid={Boolean(errors.portfolio)}
                    value={form.portfolio}
                    onChange={(event) =>
                      updateField("portfolio", event.target.value)
                    }
                    placeholder="https://your-portfolio.com"
                    className="h-11 rounded-xl border-input bg-background pl-10 text-[13px] font-medium shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                  />
                </div>
                {errors.portfolio ? (
                  <FieldError>{errors.portfolio}</FieldError>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Existing store, portfolio or social page.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="store-experience"
                  className="text-xs font-semibold text-foreground"
                >
                  Experience{" "}
                  <span className="text-[10.5px] font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Textarea
                  id="store-experience"
                  name="experience"
                  rows={3}
                  maxLength={EXPERIENCE_MAX}
                  disabled={disabled}
                  value={form.experience}
                  onChange={(event) =>
                    updateField("experience", event.target.value)
                  }
                  placeholder="How long have you been creating digital products? What tools do you use?"
                  className="min-h-[88px] resize-y rounded-xl border-input bg-background px-3.5 py-2.5 text-[13px] leading-relaxed shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
              </div>
            </div>

            {/* Contact summary */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-3 text-[11.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3.5" />
                {applicant.name || "Buyer account"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {applicant.email || "—"}
              </span>
            </div>

            {/* Guidelines checkbox */}
            <label
              htmlFor="store-agree"
              className={cn(
                "mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed transition-colors",
                errors.agree
                  ? "border-rose-300 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/10"
                  : "border-border/70 bg-background dark:bg-input/20",
                disabled && "cursor-not-allowed opacity-70"
              )}
            >
              <input
                id="store-agree"
                name="agree"
                type="checkbox"
                required
                disabled={disabled}
                checked={agree}
                onChange={(event) => {
                  setAgree(event.target.checked)
                  setErrors((prev) => ({ ...prev, agree: "" }))
                }}
                className="mt-0.5 size-4 shrink-0 rounded border-input accent-[var(--brand)] disabled:cursor-not-allowed"
              />
              <span className="text-foreground/80">
                I confirm the information above is accurate and I agree to the
                PixelMart seller guidelines and digital product terms.
              </span>
            </label>
            {errors.agree ? (
              <div className="mt-1.5">
                <FieldError>{errors.agree}</FieldError>
              </div>
            ) : null}

            {/* Actions */}
            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {formLocked
                  ? "Application details are locked while this status is previewed."
                  : "Submitting sends your store profile to the admin review queue."}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {isRejected ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => {
                      setStatus("pending")
                      setErrors({})
                      toast.add({
                        title: "Application resubmitted",
                        description:
                          "Design preview only — your updated store details are not sent to an admin yet.",
                        type: "info",
                      })
                    }}
                    className="h-10 rounded-xl px-4 text-xs font-semibold"
                  >
                    <Send className="size-3.5" />
                    Resubmit for Review
                  </Button>
                ) : null}

                {status === "approved" ? (
                  <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4" />
                    Seller Dashboard unlocked on approval
                  </span>
                ) : (
                  <Button
                    type="submit"
                    disabled={disabled || status === "pending"}
                    className="h-10 min-w-[170px] rounded-xl bg-brand px-5 text-[13px] font-bold text-white shadow-sm shadow-brand/25 hover:bg-brand/90"
                  >
                    {isSubmitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    {isSubmitting
                      ? "Submitting..."
                      : status === "pending"
                        ? "Application Pending"
                        : status === "rejected"
                          ? "Update & Resubmit"
                          : "Submit Application"}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </section>

        {/* ---------------- Sidebar: timeline + benefits + note ---------------- */}
        <aside className="space-y-5">
          {/* Application status timeline */}
          <section
            aria-labelledby="application-status-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03]"
          >
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-brand/10 text-brand">
                <Layers className="size-4" />
              </span>
              <h2
                id="application-status-heading"
                className="text-[15px] font-bold text-foreground"
              >
                Application Status
              </h2>
            </div>

            <ol className="mt-4">
              {steps.map((step, index) => {
                const isLast = index === steps.length - 1
                const iconState = step.state
                return (
                  <li
                    key={step.title}
                    className="relative flex gap-3 pb-5 last:pb-0"
                  >
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-7 left-[13px] h-[calc(100%-20px)] w-px",
                          iconState === "done"
                            ? "bg-emerald-400/60"
                            : "bg-border"
                        )}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 grid size-[27px] shrink-0 place-items-center rounded-full border text-[11px] font-bold",
                        iconState === "done" &&
                          "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
                        iconState === "current" &&
                          "border-amber-300 bg-amber-50 text-amber-600 ring-4 ring-amber-100/70 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/10",
                        iconState === "error" &&
                          "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
                        iconState === "todo" &&
                          "border-border bg-muted/50 text-muted-foreground"
                      )}
                    >
                      {iconState === "done" ? (
                        <Check className="size-3.5" />
                      ) : iconState === "current" ? (
                        <Clock className="size-3.5" />
                      ) : iconState === "error" ? (
                        <XCircle className="size-3.5" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p
                        className={cn(
                          "text-[12.5px] font-semibold",
                          iconState === "todo"
                            ? "text-muted-foreground"
                            : "text-foreground"
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Seller benefits */}
          <section
            aria-labelledby="seller-benefits-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03]"
          >
            <h2
              id="seller-benefits-heading"
              className="text-[15px] font-bold text-foreground"
            >
              What you get as a Seller
            </h2>
            <ul className="mt-3.5 space-y-3">
              {[
                {
                  icon: Store,
                  title: "Your own storefront",
                  text: "Publish unlimited digital products with previews, pricing and file details.",
                },
                {
                  icon: Wallet,
                  title: "Sales & revenue overview",
                  text: "Track earnings, orders and bestselling products from one dashboard.",
                },
                {
                  icon: Star,
                  title: "Buyer reviews & ratings",
                  text: "Build trust with verified feedback from buyers who completed a purchase.",
                },
                {
                  icon: ShieldCheck,
                  title: "Admin-reviewed marketplace",
                  text: "Every seller is reviewed so buyers can shop with confidence.",
                },
              ].map((benefit) => {
                const Icon = benefit.icon
                return (
                  <li key={benefit.title} className="flex items-start gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-foreground">
                        {benefit.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                        {benefit.text}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Access rules note */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-border/70 bg-muted/35 p-4 text-[11.5px] leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-foreground/60" />
            <span>
              Only an admin approval changes your role from{" "}
              <strong className="font-semibold text-foreground">Buyer</strong>{" "}
              to{" "}
              <strong className="font-semibold text-foreground">Seller</strong>.
              While your application is pending or rejected, Seller Dashboard
              features stay locked.
            </span>
          </div>
        </aside>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Admin review design preview (sample rows, local state only)
// ---------------------------------------------------------------------------
function AdminReviewView({ applications, onDecision, onBack, onReset }) {
  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length
  const approvedCount = applications.filter(
    (application) => application.status === "approved"
  ).length
  const rejectedCount = applications.filter(
    (application) => application.status === "rejected"
  ).length

  const summary = [
    {
      label: "Pending Review",
      value: pendingCount,
      icon: Clock,
      tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      tint: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      tint: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-foreground sm:text-[28px]">
              Seller Applications
            </h1>
            <Badge
              variant="outline"
              className="rounded-full border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
            >
              Admin design preview
            </Badge>
          </div>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Review store applications and approve or reject them. Approval
            changes the applicant&apos;s role from Buyer to Seller.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className="h-9 rounded-full px-4 text-xs font-semibold"
          >
            Reset samples
          </Button>
          <Button
            type="button"
            onClick={onBack}
            className="h-9 rounded-full bg-ink px-4 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-white dark:text-ink dark:hover:bg-white/90"
          >
            <ArrowLeft className="size-3.5" />
            Back to buyer view
          </Button>
        </div>
      </div>

      {/* Design-preview notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
        <CircleAlert className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="font-bold">Design preview.</strong> Approve and
          Reject only update this sample list in your browser. Saving decisions
          to MongoDB, updating the applicant&apos;s role and notifying the buyer
          will be connected when the admin workflow is implemented.
        </span>
      </div>

      {/* Summary */}
      <section
        aria-label="Application summary"
        className="grid gap-4 sm:grid-cols-3"
      >
        {summary.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-4 shadow-sm shadow-ink/[0.03]"
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-xl",
                  item.tint
                )}
              >
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-[11.5px] font-medium text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-xl leading-tight font-extrabold tracking-tight text-foreground">
                  {item.value}
                </p>
              </div>
            </div>
          )
        })}
      </section>

      {/* Applications list */}
      <section aria-label="Seller applications" className="space-y-4">
        {applications.map((application) => {
          const isPending = application.status === "pending"
          return (
            <article
              key={application.id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 bg-muted/25 px-5 py-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand to-amber-500 text-sm font-extrabold text-white shadow-sm shadow-brand/25">
                    {(application.storeName || "PM").slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[14.5px] font-bold text-foreground">
                        {application.storeName}
                      </h2>
                      <span className="rounded-full bg-background px-2 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground ring-1 ring-border">
                        #{application.id}
                      </span>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <UserRound className="size-3" />
                        {application.applicant}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3" />
                        {application.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3" />
                        Submitted {application.submitted}
                      </span>
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap",
                    application.status === "pending" &&
                      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
                    application.status === "approved" &&
                      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
                    application.status === "rejected" &&
                      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                  )}
                >
                  {application.status === "pending" ? (
                    <Clock className="size-3" />
                  ) : application.status === "approved" ? (
                    <CheckCircle2 className="size-3" />
                  ) : (
                    <XCircle className="size-3" />
                  )}
                  {application.status === "pending"
                    ? "Pending review"
                    : application.status === "approved"
                      ? "Approved"
                      : "Rejected"}
                </span>
              </div>

              <div className="grid gap-4 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_220px]">
                <div className="min-w-0">
                  <p className="text-[12.5px] leading-relaxed text-foreground/80">
                    {application.description}
                  </p>

                  <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px]">
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="text-muted-foreground">Category:</dt>
                      <dd className="font-semibold text-foreground">
                        {application.category}
                      </dd>
                    </div>
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="text-muted-foreground">Portfolio:</dt>
                      <dd className="font-semibold text-sky-600 dark:text-sky-300">
                        {application.portfolio}
                      </dd>
                    </div>
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="text-muted-foreground">Catalog:</dt>
                      <dd className="font-semibold text-foreground">
                        {application.products}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-col justify-center gap-2 border-t border-border/60 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                  {isPending ? (
                    <>
                      <Button
                        type="button"
                        onClick={() => onDecision(application.id, "approved")}
                        className="h-9 w-full rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="size-3.5" />
                        Approve Application
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => onDecision(application.id, "rejected")}
                        className="h-9 w-full rounded-xl border-rose-200 px-4 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/25 dark:text-rose-300 dark:hover:bg-rose-500/10"
                      >
                        <XCircle className="size-3.5" />
                        Reject Application
                      </Button>
                      <p className="text-center text-[10.5px] leading-snug text-muted-foreground">
                        Approval switches the account to Seller.
                      </p>
                    </>
                  ) : (
                    <>
                      <p
                        className={cn(
                          "rounded-xl px-3 py-2.5 text-center text-[11.5px] leading-relaxed font-semibold",
                          application.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                        )}
                      >
                        {application.status === "approved"
                          ? "Approved — applicant becomes a Seller and unlocks the Seller Dashboard."
                          : "Rejected — applicant stays a Buyer and can update and resubmit."}
                      </p>
                      <p className="text-center text-[10.5px] text-muted-foreground">
                        Decision recorded in this design preview
                      </p>
                    </>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function BecomeSeller({ applicant }) {
  const [view, setView] = useState("buyer")
  const [status, setStatus] = useState("not-submitted")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [agree, setAgree] = useState(false)
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    phone: applicant.phone ?? "",
    category: "",
    portfolio: "",
    experience: "",
  })
  const [errors, setErrors] = useState({})
  const [applications, setApplications] = useState(SAMPLE_APPLICATIONS)

  function validateApplication() {
    const nextErrors = {}
    const storeName = form.storeName.trim()
    const storeDescription = form.storeDescription.trim()
    const phone = form.phone.trim()
    const portfolio = form.portfolio.trim()

    if (storeName.length < 3) {
      nextErrors.storeName = "Store name must be at least 3 characters."
    } else if (storeName.length > 60) {
      nextErrors.storeName = "Store name must be 60 characters or fewer."
    }

    if (storeDescription.length < 20) {
      nextErrors.storeDescription =
        "Please describe your store in at least 20 characters so an admin can review it."
    }

    const digits = phone.replace(/\D/g, "").length
    if (
      !phone ||
      !/^[0-9+()\-.\s]+$/.test(phone) ||
      digits < 6 ||
      digits > 20
    ) {
      nextErrors.phone = "Please enter a valid phone number."
    }

    if (!form.category) {
      nextErrors.category = "Please choose a main product category."
    }

    if (!isValidOptionalUrl(portfolio)) {
      nextErrors.portfolio = "Please enter a valid portfolio or store link."
    }

    if (!agree) {
      nextErrors.agree =
        "Please confirm the information is accurate and accept the seller guidelines."
    }

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validateApplication()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.add({
        title: "Check your application",
        description: "Please fix the highlighted fields and try again.",
        type: "error",
      })
      return
    }

    setIsSubmitting(true)
    // Simulate the submit round-trip for the design preview only.
    await new Promise((resolve) => setTimeout(resolve, 600))
    setIsSubmitting(false)
    setStatus("pending")
    toast.add({
      title: "Application submitted",
      description:
        "Design preview only — admin review and saving to the database will be connected later.",
      type: "success",
    })
  }

  function handleDecision(id, decision) {
    setApplications((prev) =>
      prev.map((application) =>
        application.id === id
          ? { ...application, status: decision }
          : application
      )
    )
    toast.add({
      title:
        decision === "approved"
          ? "Application approved (preview)"
          : "Application rejected (preview)",
      description:
        decision === "approved"
          ? "In the real workflow this buyer's role would become Seller and their Seller Dashboard would unlock."
          : "In the real workflow this buyer would stay a Buyer and could update and resubmit.",
      type: "info",
    })
  }

  return (
    <div>
      {view === "buyer" ? (
        <>
          <DashboardPageHeader
            title="Become a Seller"
            description="Apply to open your own storefront on PixelMart."
            actions={
              <>
                <span className="hidden items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground sm:inline-flex">
                  <ShieldCheck className="size-3.5 text-brand" />
                  Admin-reviewed applications
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setView("admin")}
                  className="h-9 rounded-full border-border bg-card px-4 text-xs font-semibold shadow-sm"
                >
                  <ShieldCheck className="size-3.5" />
                  Admin review preview
                  <span className="ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9.5px] leading-none font-bold text-white">
                    {applications.length}
                  </span>
                </Button>
              </>
            }
          />

          <div className="mt-5">
            <BuyerApplicationView
              applicant={applicant}
              status={status}
              setStatus={setStatus}
              form={form}
              setForm={setForm}
              errors={errors}
              setErrors={setErrors}
              agree={agree}
              setAgree={setAgree}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          </div>
        </>
      ) : (
        <AdminReviewView
          applications={applications}
          onDecision={handleDecision}
          onBack={() => setView("buyer")}
          onReset={() => {
            setApplications(SAMPLE_APPLICATIONS)
            toast.add({
              title: "Samples reset",
              description:
                "The sample applications are back to Pending review.",
              type: "info",
            })
          }}
        />
      )}
    </div>
  )
}
