"use client"

// ---------------------------------------------------------------------------
// My Profile (/dashboard/buyer/profile).
//
// Permitted fields (saved through PATCH /api/buyer/profile):
//   name, image, phone, bio
// Read-only fields (never sent to the API):
//   email, role, account status
//
// The server ignores anything outside the allow-list, so role/status cannot
// be changed even by crafting a request manually.
// ---------------------------------------------------------------------------
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Camera,
  CircleAlert,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react"
import { cn } from "cn"

import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { PROFILE_LIMITS } from "@/lib/buyer-constants"
import { getRoleLabel } from "@/lib/roles"

const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload"
const MAX_AVATAR_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

function isValidHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

// Upload a profile photo to imgbb and return its public URL.
async function uploadPhotoToImgbb(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
  if (!apiKey) {
    throw new Error(
      "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to .env and restart the dev server."
    )
  }

  const formData = new FormData()
  formData.append("image", file)

  let response
  try {
    response = await fetch(
      `${IMGBB_UPLOAD_URL}?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body: formData }
    )
  } catch {
    throw new Error(
      "Could not reach imgbb. Check your internet connection and try again."
    )
  }

  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success) {
    throw new Error(
      result?.error?.message || "imgbb could not upload this image."
    )
  }

  const uploadedUrl = result?.data?.url || result?.data?.display_url
  if (!uploadedUrl) {
    throw new Error("imgbb did not return an image URL.")
  }
  return uploadedUrl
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

function ReadOnlyField({ id, label, value, icon: Icon, muted = false }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold text-foreground">
        {label}
      </Label>
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
        ) : null}
        <Input
          id={id}
          type="text"
          value={value}
          readOnly
          disabled
          aria-readonly="true"
          className={cn(
            "h-11 rounded-xl border-border bg-muted/50 pl-10 text-[13px] font-medium text-muted-foreground shadow-none disabled:opacity-100 dark:bg-muted/40",
            muted && "text-muted-foreground/80"
          )}
        />
      </div>
    </div>
  )
}

export function BuyerProfile({ profile }) {
  const router = useRouter()

  // Saved profile state (updated after each successful PATCH).
  const [savedName, setSavedName] = useState(profile.name ?? "")
  const [savedPhone, setSavedPhone] = useState(profile.phone ?? "")
  const [savedBio, setSavedBio] = useState(profile.bio ?? "")
  const [savedImage, setSavedImage] = useState(profile.image ?? null)

  // Profile form state.
  const [name, setName] = useState(profile.name ?? "")
  const [phone, setPhone] = useState(profile.phone ?? "")
  const [bio, setBio] = useState(profile.bio ?? "")
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  // Change photo dialog state.
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false)
  const [photoUrl, setPhotoUrl] = useState(profile.image ?? "")
  const [photoError, setPhotoError] = useState("")
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [isSavingPhoto, setIsSavingPhoto] = useState(false)
  const fileInputRef = useRef(null)

  const roleLabel = getRoleLabel(profile.role)
  const accountStatus = profile.status || "Active"
  const photoIsValid = !photoUrl.trim() || isValidHttpUrl(photoUrl.trim())

  const isDirty =
    name.trim() !== savedName.trim() ||
    phone.trim() !== savedPhone.trim() ||
    bio.trim() !== savedBio.trim()

  // ---------------- Update profile ----------------
  function validateForm() {
    const errors = {}
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedBio = bio.trim()

    if (trimmedName.length < PROFILE_LIMITS.MIN_NAME) {
      errors.name = `Name must be at least ${PROFILE_LIMITS.MIN_NAME} characters.`
    } else if (trimmedName.length > PROFILE_LIMITS.MAX_NAME) {
      errors.name = `Name must be ${PROFILE_LIMITS.MAX_NAME} characters or fewer.`
    }

    if (trimmedPhone) {
      if (!/^[0-9+()\-.\s]+$/.test(trimmedPhone)) {
        errors.phone = "Please enter a valid phone number."
      } else {
        const digits = trimmedPhone.replace(/\D/g, "").length
        if (digits < 6 || digits > 20) {
          errors.phone = "Please enter a valid phone number."
        }
      }
      if (trimmedPhone.length > PROFILE_LIMITS.MAX_PHONE) {
        errors.phone = `Phone number must be ${PROFILE_LIMITS.MAX_PHONE} characters or fewer.`
      }
    }

    if (trimmedBio.length > PROFILE_LIMITS.MAX_BIO) {
      errors.bio = `Bio must be ${PROFILE_LIMITS.MAX_BIO} characters or fewer.`
    }

    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const errors = validateForm()
    setFieldErrors(errors)
    setFormError("")
    if (Object.keys(errors).length > 0) return

    setIsSaving(true)
    try {
      const response = await fetch("/api/buyer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // Only permitted fields are ever sent. Email, role and status are
        // intentionally left out.
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const message =
          data.error || "Could not update your profile. Please try again."
        setFormError(message)
        toast.add({
          title: "Update failed",
          description: message,
          type: "error",
        })
        return
      }

      const updated = data.profile
      if (updated) {
        setSavedName(updated.name ?? "")
        setName(updated.name ?? "")
        setSavedPhone(updated.phone ?? "")
        setPhone(updated.phone ?? "")
        setSavedBio(updated.bio ?? "")
        setBio(updated.bio ?? "")
        setSavedImage(updated.image ?? null)
      }
      setFieldErrors({})
      toast.add({
        title: "Profile updated",
        description: "Your profile information has been saved.",
        type: "success",
      })
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Please check your connection and try again."
      setFormError(message)
      toast.add({
        title: "Update failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // ---------------- Change photo ----------------
  function openPhotoDialog() {
    setPhotoUrl(savedImage ?? "")
    setPhotoError("")
    setUploadingPhoto(false)
    setPhotoDialogOpen(true)
  }

  function handlePhotoDialogChange(open) {
    if (isSavingPhoto || uploadingPhoto) return
    setPhotoDialogOpen(open)
    if (!open) setPhotoError("")
  }

  async function handleFilePicked(event) {
    const input = event.target
    const file = input.files?.[0]
    input.value = ""
    if (!file) return

    setPhotoError("")

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file (PNG, JPG, WEBP, etc.).")
      return
    }
    if (file.size > MAX_AVATAR_FILE_SIZE) {
      setPhotoError("Image is too large. Please choose a file under 5 MB.")
      return
    }

    setUploadingPhoto(true)
    try {
      const uploadedUrl = await uploadPhotoToImgbb(file)
      setPhotoUrl(uploadedUrl)
      toast.add({
        title: "Photo uploaded",
        description: "Click Save Photo to use this image on your profile.",
        type: "success",
      })
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not upload the photo. Please try again."
      setPhotoError(message)
      toast.add({
        title: "Photo upload failed",
        description: message,
        type: "error",
      })
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function savePhoto(nextImage, successMessage) {
    if (isSavingPhoto || uploadingPhoto) return

    setIsSavingPhoto(true)
    setPhotoError("")
    try {
      const response = await fetch("/api/buyer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: nextImage }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const message =
          data.error || "Could not update your photo. Please try again."
        setPhotoError(message)
        toast.add({
          title: "Photo update failed",
          description: message,
          type: "error",
        })
        return
      }

      const updatedImage = data.profile?.image ?? null
      setSavedImage(updatedImage)
      setPhotoUrl(updatedImage ?? "")
      setPhotoDialogOpen(false)
      toast.add({
        title: "Photo updated",
        description: successMessage,
        type: "success",
      })
      router.refresh()
    } catch {
      const message = "Could not reach the server. Please try again."
      setPhotoError(message)
      toast.add({
        title: "Photo update failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSavingPhoto(false)
    }
  }

  function handleSavePhoto() {
    const trimmed = photoUrl.trim()
    if (trimmed && !isValidHttpUrl(trimmed)) {
      setPhotoError("Please enter a valid http(s) image URL.")
      return
    }
    savePhoto(trimmed || null, "Your profile photo has been updated.")
  }

  function handleRemovePhoto() {
    savePhoto(null, "Your profile photo has been removed.")
  }

  const previewUser = {
    name: name.trim() || savedName || profile.email || "PixelMart user",
    image: photoIsValid && photoUrl.trim() ? photoUrl.trim() : null,
  }

  return (
    <div>
      <DashboardPageHeader
        title="My Profile"
        description="Manage your profile information."
      />

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
        {/* ---------------- Main profile card ---------------- */}
        <section className="rounded-2xl border border-border/70 bg-card shadow-sm shadow-ink/[0.03]">
          <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-start sm:p-6">
            {/* Avatar column */}
            <div className="flex flex-col items-center gap-4 sm:w-[168px] sm:shrink-0 sm:pt-1">
              <div className="rounded-full bg-muted/50 p-1.5 ring-1 ring-border/70">
                <UserAvatar
                  user={{ name: savedName || profile.email, image: savedImage }}
                  className="size-28 shadow-sm"
                  imageClassName="object-cover"
                  fallbackClassName="bg-linear-to-br from-brand to-amber-500 text-2xl font-extrabold text-white"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openPhotoDialog}
                className="h-8 rounded-full border-brand/40 bg-brand/[0.04] px-4 text-xs font-semibold text-brand shadow-none hover:border-brand/60 hover:bg-brand/10 dark:bg-brand/10"
              >
                <Camera className="size-3.5" />
                Change Photo
              </Button>
            </div>

            {/* Editable fields */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="min-w-0 flex-1 space-y-4"
            >
              {formError ? (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] leading-snug text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  <CircleAlert className="mt-px size-4 shrink-0" />
                  {formError}
                </p>
              ) : null}

              <div className="space-y-1.5">
                <Label
                  htmlFor="profile-name"
                  className="text-xs font-semibold text-foreground"
                >
                  Name
                </Label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="profile-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={PROFILE_LIMITS.MAX_NAME}
                    value={name}
                    disabled={isSaving}
                    aria-invalid={Boolean(fieldErrors.name)}
                    onChange={(event) => {
                      setName(event.target.value)
                      setFieldErrors((prev) => ({ ...prev, name: "" }))
                      setFormError("")
                    }}
                    placeholder="Your full name"
                    className="h-11 rounded-xl border-input bg-background pl-10 text-[13px] font-medium shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                  />
                </div>
                {fieldErrors.name ? (
                  <FieldError>{fieldErrors.name}</FieldError>
                ) : null}
              </div>

              <ReadOnlyField
                id="profile-email"
                label="Email Address"
                value={profile.email || "—"}
                icon={Mail}
                muted
              />

              <div className="space-y-1.5">
                <Label
                  htmlFor="profile-phone"
                  className="text-xs font-semibold text-foreground"
                >
                  Phone
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={PROFILE_LIMITS.MAX_PHONE}
                    value={phone}
                    disabled={isSaving}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    onChange={(event) => {
                      setPhone(event.target.value)
                      setFieldErrors((prev) => ({ ...prev, phone: "" }))
                      setFormError("")
                    }}
                    placeholder="+880 1712 345678"
                    className="h-11 rounded-xl border-input bg-background pl-10 text-[13px] font-medium shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                  />
                </div>
                {fieldErrors.phone ? (
                  <FieldError>{fieldErrors.phone}</FieldError>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="profile-bio"
                    className="text-xs font-semibold text-foreground"
                  >
                    Bio
                  </Label>
                  <span className="text-[10.5px] text-muted-foreground">
                    {bio.trim().length}/{PROFILE_LIMITS.MAX_BIO}
                  </span>
                </div>
                <Textarea
                  id="profile-bio"
                  name="bio"
                  rows={4}
                  maxLength={PROFILE_LIMITS.MAX_BIO}
                  value={bio}
                  disabled={isSaving}
                  aria-invalid={Boolean(fieldErrors.bio)}
                  onChange={(event) => {
                    setBio(event.target.value)
                    setFieldErrors((prev) => ({ ...prev, bio: "" }))
                    setFormError("")
                  }}
                  placeholder="Tell other creators a little about yourself."
                  className="min-h-[104px] resize-y rounded-xl border-input bg-background px-3.5 py-2.5 text-[13px] leading-relaxed shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
                {fieldErrors.bio ? (
                  <FieldError>{fieldErrors.bio}</FieldError>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                {isDirty && !isSaving ? (
                  <span className="mr-auto text-[11.5px] font-medium text-amber-600 dark:text-amber-300">
                    You have unsaved changes
                  </span>
                ) : null}
                <Button
                  type="submit"
                  disabled={isSaving || !isDirty}
                  className="h-10 min-w-[170px] rounded-xl bg-brand px-6 text-[13px] font-bold text-white shadow-sm shadow-brand/25 hover:bg-brand/90"
                >
                  {isSaving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  {isSaving ? "Updating..." : "Update Profile"}
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* ---------------- Account Info (read-only) ---------------- */}
        <aside className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-ink/[0.03] lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            <h2 className="text-[15px] font-bold text-foreground">
              Account Info
            </h2>
          </div>

          <dl className="mt-4 space-y-1 divide-y divide-border/60">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-[12.5px] text-muted-foreground">Role</dt>
              <dd>
                <Badge
                  variant="outline"
                  className="rounded-full border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300"
                >
                  {roleLabel}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-[12.5px] text-muted-foreground">Status</dt>
              <dd>
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {accountStatus}
                </Badge>
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border/70 bg-muted/35 p-3.5 text-[11.5px] leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-foreground/60" />
            <span>
              Role and account status cannot be changed by you. Contact support
              if something looks wrong.
            </span>
          </div>
        </aside>
      </div>

      {/* ---------------- Change Photo dialog ---------------- */}
      <Dialog open={photoDialogOpen} onOpenChange={handlePhotoDialogChange}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
          <div className="border-b border-border/70 px-5 py-4 pr-12">
            <DialogTitle className="text-base font-bold text-foreground">
              Change Photo
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">
              Paste an image link or upload a photo. Square images look best.
            </DialogDescription>
          </div>

          <div className="space-y-4 px-5 py-4">
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-full bg-muted/50 p-1.5 ring-1 ring-border/70">
                <UserAvatar
                  user={previewUser}
                  className="size-24 shadow-sm"
                  imageClassName="object-cover"
                  fallbackClassName="bg-linear-to-br from-brand to-amber-500 text-xl font-extrabold text-white"
                />
              </div>
              <p className="text-[11.5px] text-muted-foreground">
                {photoUrl.trim()
                  ? "Photo preview"
                  : "No photo — initials will be shown"}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="photo-url"
                className="text-xs font-semibold text-foreground"
              >
                Image URL
              </Label>
              <div className="relative">
                <ImagePlus className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  id="photo-url"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  disabled={isSavingPhoto || uploadingPhoto}
                  value={photoUrl}
                  onChange={(event) => {
                    setPhotoUrl(event.target.value)
                    setPhotoError("")
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  className="h-10 rounded-xl border-input bg-background pl-10 text-[12.5px] shadow-none focus-visible:border-brand focus-visible:ring-brand/15 dark:bg-input/30"
                />
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Use a direct link to a PNG, JPG or WEBP image.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px flex-1 bg-border/70" />
              <span className="text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
                or upload
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-border/70" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFilePicked}
            />
            <Button
              type="button"
              variant="outline"
              disabled={isSavingPhoto || uploadingPhoto}
              onClick={() => fileInputRef.current?.click()}
              className="h-10 w-full rounded-xl border-dashed border-border bg-muted/20 text-xs font-semibold shadow-none hover:bg-muted/40"
            >
              {uploadingPhoto ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              {uploadingPhoto
                ? "Uploading photo..."
                : "Choose an image from your device"}
            </Button>
            <p className="-mt-2 text-center text-[10.5px] text-muted-foreground">
              PNG, JPG or WEBP up to 5 MB.
            </p>

            {photoError ? (
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] leading-snug text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <CircleAlert className="mt-px size-3.5 shrink-0" />
                {photoError}
              </p>
            ) : null}
          </div>

          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t border-border/70 bg-muted/30 px-5 py-3">
            {savedImage ? (
              <Button
                type="button"
                variant="ghost"
                disabled={isSavingPhoto || uploadingPhoto}
                onClick={handleRemovePhoto}
                className="mr-auto h-9 rounded-full px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-300 dark:hover:bg-rose-500/10"
              >
                {isSavingPhoto ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
                Remove
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              disabled={isSavingPhoto || uploadingPhoto}
              onClick={() => handlePhotoDialogChange(false)}
              className="h-9 rounded-full px-4 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={
                isSavingPhoto ||
                uploadingPhoto ||
                !photoIsValid ||
                photoUrl.trim() === (savedImage ?? "")
              }
              onClick={handleSavePhoto}
              className="h-9 rounded-full bg-brand px-5 text-xs font-semibold text-white hover:bg-brand/90"
            >
              {isSavingPhoto ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              {isSavingPhoto ? "Saving..." : "Save Photo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
