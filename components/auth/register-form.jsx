"use client"

// Registration card ("Create Your Account") for /register.
// Includes:
// - account role tabs (Buyer / Seller) sent to better-auth as `role`
// - email/password sign-up and Google sign-up handlers
// - optional profile photo via an image URL or an imgbb upload, with a live
//   preview for both sources
//
// The matching server-side `role` field is configured in lib/auth.js.
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Check,
  CircleAlert,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  ShoppingBag,
  Store,
  Upload,
  User,
  UserPlus,
} from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import {
  AuthDivider,
  GoogleButton,
  PasswordInput,
  authInputClass,
} from "@/components/auth/auth-controls"
import { authClient } from "@/lib/auth-client"

// Account roles shown as tabs. Values are what we store in the `role` field.
const roleOptions = [
  {
    value: "buyer",
    label: "Buyer",
    description: "Browse and buy premium digital products.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    label: "Seller",
    description: "List and sell your own digital creations.",
    icon: Store,
  },
]

// Live password requirements shown under the password field.
const passwordRules = [
  {
    key: "length",
    label: "At least 6 characters",
    test: (value) => value.length >= 6,
  },
  {
    key: "uppercase",
    label: "At least one uppercase letter (A–Z)",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    key: "lowercase",
    label: "At least one lowercase letter (a–z)",
    test: (value) => /[a-z]/.test(value),
  },
]

// Simple email shape check used by the manual (noValidate) form validation.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The reference shows a portrait preview. We reuse the avatar from
// public/images/signup.png (54x54 region at 57,79) as a CSS sprite so no extra
// image file is needed.
const AVATAR_PREVIEW_SIZE = 44
const avatarScale = AVATAR_PREVIEW_SIZE / 54
const avatarPreviewStyle = {
  backgroundImage: "url('/images/signup.png')",
  backgroundRepeat: "no-repeat",
  backgroundSize: `${1536 * avatarScale}px ${1024 * avatarScale}px`,
  backgroundPosition: `-${57 * avatarScale}px -${79 * avatarScale}px`,
}

// imgbb allows larger files, but avatars should stay small for quick uploads.
const MAX_AVATAR_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload"

// Upload an avatar file to imgbb and return its public image URL.
// The API key comes from NEXT_PUBLIC_IMGBB_API_KEY in .env.
async function uploadAvatarToImgbb(file) {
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
      {
        method: "POST",
        body: formData,
      }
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

export function RegisterForm() {
  const router = useRouter()

  // Text field state.
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  // Selected account role: "buyer" or "seller".
  const [role, setRole] = useState("buyer")

  // Profile photo state:
  // - photoUrl: URL typed in "Image Link" mode
  // - uploadedPhotoUrl: URL returned by imgbb in "Upload" mode
  // - previewUrl: local blob URL shown immediately while/after uploading
  const [photoMode, setPhotoMode] = useState("link")
  const [photoUrl, setPhotoUrl] = useState("")
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState("")

  // Form feedback and busy flags.
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const selectedRole =
    roleOptions.find((option) => option.value === role) ?? roleOptions[0]

  // The photo shown in the preview circle:
  // - link mode: the pasted URL
  // - upload mode: the local preview (instant) or the imgbb URL fallback
  const avatarPreviewSrc =
    photoMode === "link" ? photoUrl.trim() : previewUrl || uploadedPhotoUrl

  const uploadLabel = uploadingPhoto
    ? "Uploading to imgbb..."
    : uploadedPhotoUrl
      ? "Photo uploaded — choose another"
      : "Choose an image to upload"

  // Revoke the local blob URL when it changes or the card unmounts so we
  // don't leak browser memory.
  useEffect(() => {
    if (!previewUrl) return undefined
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function clearFormError() {
    if (formError) setFormError("")
  }

  function handleRoleChange(nextRole) {
    setRole(nextRole)
    clearFormError()
  }

  function handlePhotoModeChange(nextMode) {
    setPhotoMode(nextMode)
    setPhotoError("")
  }

  // Upload-mode file handler: preview instantly, then upload to imgbb and save
  // the returned URL for registration.
  async function handlePhotoFileChange(event) {
    const input = event.target
    const file = input.files?.[0]

    if (!file) return

    // Reset the input so picking the same file again still fires onChange.
    input.value = ""

    setPhotoError("")

    if (!file.type.startsWith("image/")) {
      const message = "Please choose an image file (PNG, JPG, WEBP, etc.)."
      setPhotoError(message)
      toast.add({
        title: "Unsupported file",
        description: message,
        type: "error",
      })
      return
    }

    if (file.size > MAX_AVATAR_FILE_SIZE) {
      const message = "Image is too large. Please choose a file under 5 MB."
      setPhotoError(message)
      toast.add({
        title: "Image too large",
        description: message,
        type: "error",
      })
      return
    }

    // Show the picked file immediately while the upload runs.
    setPreviewUrl(URL.createObjectURL(file))
    setUploadedPhotoUrl("")
    setUploadingPhoto(true)

    try {
      const uploadedUrl = await uploadAvatarToImgbb(file)
      setUploadedPhotoUrl(uploadedUrl)
      toast.add({
        title: "Photo uploaded",
        description: "Your profile photo is ready to use.",
        type: "success",
      })
    } catch (error) {
      setPreviewUrl("")
      setUploadedPhotoUrl("")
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

  // Email/password registration handler.
  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    if (uploadingPhoto) {
      toast.add({
        title: "Photo still uploading",
        description: "Please wait for your photo to finish uploading.",
        type: "warning",
      })
      return
    }

    setFormError("")

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail || !password) {
      const message = "Please fill in your full name, email and password."
      setFormError(message)
      toast.add({
        title: "Missing details",
        description: message,
        type: "warning",
      })
      return
    }

    if (!emailPattern.test(trimmedEmail)) {
      const message = "Please enter a valid email address."
      setFormError(message)
      toast.add({
        title: "Invalid email",
        description: message,
        type: "warning",
      })
      return
    }

    const failedRule = passwordRules.find((rule) => !rule.test(password))
    if (failedRule) {
      const message = `Password requirement not met: ${failedRule.label}.`
      setFormError(message)
      toast.add({
        title: "Weak password",
        description: message,
        type: "warning",
      })
      return
    }

    // Never submit the local blob URL; only a real remote image URL is sent.
    const imageUrl = photoMode === "link" ? photoUrl.trim() : uploadedPhotoUrl
    const selectedRoleValue = roleOptions.some(
      (option) => option.value === role
    )
      ? role
      : "buyer"

    setIsSubmitting(true)

    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role: selectedRoleValue,
        image: imageUrl || undefined,
        // After sign-up better-auth signs the user in and sends them to
        // /dashboard, which redirects to /dashboard/buyer or /dashboard/seller
        // based on the saved role.
        callbackURL: "/dashboard",
      })

      if (error) {
        const message =
          error.message || "Could not create your account. Please try again."
        setFormError(message)
        toast.add({
          title: "Sign up failed",
          description: message,
          type: "error",
        })
        return
      }

      toast.add({
        title: "Account created",
        description: `Welcome to PixelMart! Your ${selectedRole.label} dashboard is ready.`,
        type: "success",
      })
      // Role-aware landing: /dashboard redirects buyers and sellers to their
      // own dashboard on the server.
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your account."
      setFormError(message)
      toast.add({
        title: "Sign up failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Google sign-up handler.
  async function handleGoogleAuth() {
    if (isGoogleLoading) return

    setIsGoogleLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      })

      if (error) {
        toast.add({
          title: "Google sign-up failed",
          description: error.message || "Could not start Google sign-up.",
          type: "error",
        })
      }
    } catch (error) {
      toast.add({
        title: "Google sign-up failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while starting Google sign-up.",
        type: "error",
      })
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <section
      id="register"
      className="flex h-full flex-col rounded-[20px] border border-[#e6e8f2] bg-white p-5 text-[#0f1d3a] shadow-[0_4px_24px_rgba(15,29,58,0.05)] sm:p-7"
    >
      {/* Card heading */}
      <header>
        <h2 className="text-[25px] leading-tight font-extrabold tracking-tight text-[#0f1d3a] sm:text-[27px]">
          Create Your Account
        </h2>
        <p className="mt-1 text-[12.5px] text-slate-500">
          Join PixelMart and start exploring digital resources.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-1 flex-col gap-3"
      >
        {/* Hidden field keeps the selected role in native form data too. */}
        <input type="hidden" name="role" value={role} />

        {/* Account role tabs: Buyer or Seller */}
        <fieldset>
          <legend className="mb-1.5 text-[12px] font-semibold text-[#0f1d3a]">
            Account Type <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-2 gap-1 rounded-[10px] border border-[#e2e5f1] bg-[#f7f8fc] p-1">
            {roleOptions.map((option) => {
              const Icon = option.icon
              const active = role === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  disabled={isSubmitting}
                  onClick={() => handleRoleChange(option.value)}
                  className={cn(
                    "flex h-9 items-center justify-center gap-1.5 rounded-lg border text-[12px] font-semibold transition-colors disabled:opacity-60",
                    active
                      ? "border-brand/70 bg-[#fff5ec] text-brand shadow-sm"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  )}
                >
                  <Icon className="size-3.5" />
                  {option.label}
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {selectedRole.description}
          </p>
        </fieldset>

        {/* Full name */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-name"
            className="gap-0.5 text-[12px] font-semibold text-[#0f1d3a]"
          >
            Full Name <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="register-name"
              name="name"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
                clearFormError()
              }}
              className={authInputClass}
            />
          </div>
        </div>

        {/* Email address */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-email"
            className="gap-0.5 text-[12px] font-semibold text-[#0f1d3a]"
          >
            Email Address <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                clearFormError()
              }}
              className={authInputClass}
            />
          </div>
        </div>

        {/* Profile photo: image link or imgbb upload tab */}
        <div className="space-y-1.5">
          <Label className="gap-0.5 text-[12px] font-semibold text-[#0f1d3a]">
            Profile Photo <span className="text-red-500">*</span>
            <span className="font-normal text-slate-400">(Optional)</span>
          </Label>

          {/* Source switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-[10px] border border-[#e2e5f1] bg-[#f7f8fc] p-1">
            <button
              type="button"
              aria-pressed={photoMode === "link"}
              disabled={isSubmitting || uploadingPhoto}
              onClick={() => handlePhotoModeChange("link")}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-lg border text-[12px] font-semibold transition-colors disabled:opacity-60",
                photoMode === "link"
                  ? "border-brand/70 bg-[#fff5ec] text-brand shadow-sm"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              )}
            >
              <Link2 className="size-3.5" />
              Image Link
            </button>
            <button
              type="button"
              aria-pressed={photoMode === "upload"}
              disabled={isSubmitting || uploadingPhoto}
              onClick={() => handlePhotoModeChange("upload")}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-lg border text-[12px] font-semibold transition-colors disabled:opacity-60",
                photoMode === "upload"
                  ? "border-brand/70 bg-[#fff5ec] text-brand shadow-sm"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              )}
            >
              <Upload className="size-3.5" />
              Upload (imgbb)
            </button>
          </div>

          {/* Image URL input (link mode) */}
          {photoMode === "link" ? (
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="register-photo-url"
                name="photoUrl"
                type="url"
                placeholder="Paste image URL (e.g. https://i.ibb.co/abc123/image.jpg)"
                value={photoUrl}
                onChange={(event) => {
                  setPhotoUrl(event.target.value)
                  if (photoError) setPhotoError("")
                }}
                className={authInputClass}
              />
            </div>
          ) : (
            /* File picker (upload mode): selecting a file uploads it to imgbb */
            <label
              className={cn(
                "flex h-10 items-center gap-2 rounded-[10px] border border-dashed border-[#cfd5e6] bg-[#fafbff] px-3 text-[12px] text-slate-500 transition-colors",
                uploadingPhoto
                  ? "cursor-wait opacity-70"
                  : "cursor-pointer hover:border-brand/60 hover:text-slate-700"
              )}
            >
              {uploadingPhoto ? (
                <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
              ) : (
                <Upload className="size-4 shrink-0 text-slate-400" />
              )}
              <span className="truncate">{uploadLabel}</span>
              <input
                type="file"
                name="photoFile"
                accept="image/*"
                className="sr-only"
                disabled={uploadingPhoto || isSubmitting}
                onChange={handlePhotoFileChange}
              />
            </label>
          )}

          {photoError ? (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-[11px] leading-snug text-red-500"
            >
              <CircleAlert className="mt-px size-3.5 shrink-0" />
              {photoError}
            </p>
          ) : null}
        </div>

        {/* Photo preview row */}
        <div>
          <div className="flex items-center gap-1.5">
            <span className="grid size-4 place-items-center rounded-full bg-emerald-500 text-white">
              <Check className="size-2.5" strokeWidth={3.5} />
            </span>
            <span className="text-[12px] font-medium text-slate-600">
              Photo preview
            </span>
            {uploadingPhoto ? (
              <span className="text-[11px] text-slate-400">Uploading...</span>
            ) : null}
            {!uploadingPhoto && photoMode === "upload" && uploadedPhotoUrl ? (
              <span className="text-[11px] font-medium text-emerald-600">
                Uploaded
              </span>
            ) : null}
          </div>
          <Avatar className="mt-2 size-11 shadow-sm ring-1 ring-[#dfe3f0]">
            {avatarPreviewSrc ? (
              <AvatarImage src={avatarPreviewSrc} alt="Profile photo preview" />
            ) : null}
            <AvatarFallback className="bg-[#0e1c3a]">
              <span
                role="img"
                aria-label="Default profile photo preview"
                className="size-full"
                style={avatarPreviewStyle}
              />
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Password + live helper rules */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-password"
            className="gap-0.5 text-[12px] font-semibold text-[#0f1d3a]"
          >
            Password <span className="text-red-500">*</span>
          </Label>
          <PasswordInput
            id="register-password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              clearFormError()
            }}
          />

          <ul className="space-y-1 pt-0.5">
            {passwordRules.map((rule) => {
              const passed = rule.test(password)

              return (
                <li
                  key={rule.key}
                  className={cn(
                    "flex items-center gap-2 text-[11.5px]",
                    passed ? "text-slate-600" : "text-slate-400"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded-full",
                      passed
                        ? "bg-emerald-500 text-white"
                        : "bg-[#e7eaf3] text-slate-400"
                    )}
                  >
                    <Check className="size-2.5" strokeWidth={3.5} />
                  </span>
                  {rule.label}
                </li>
              )
            })}
          </ul>
        </div>

        {formError ? (
          <p
            role="alert"
            className="flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] leading-snug text-red-600"
          >
            <CircleAlert className="mt-px size-3.5 shrink-0" />
            {formError}
          </p>
        ) : null}

        {/* Primary submit button */}
        <Button
          type="submit"
          disabled={isSubmitting || uploadingPhoto}
          className="mt-1 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-white shadow-md shadow-brand/25 hover:bg-brand/90 disabled:opacity-70"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <UserPlus className="size-4" />
          )}
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </Button>

        <AuthDivider />

        {/* Google sign-up */}
        <GoogleButton
          onClick={handleGoogleAuth}
          loading={isGoogleLoading}
          disabled={isSubmitting || uploadingPhoto}
        />

        {/* Switch to login */}
        <p className="mt-1 text-center text-[12px] text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-brand hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </section>
  )
}
