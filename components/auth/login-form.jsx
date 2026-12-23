"use client"

// Login card ("Welcome Back!") for /login.
// Wires the email/password and Google handlers to better-auth, with toast
// feedback and busy states. Keep the visual design matching the reference.
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, Loader2, LogIn, Mail, ShieldCheck } from "lucide-react"

import { Logo } from "@/components/logo"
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

// Simple email shape check used by the manual (noValidate) form validation.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm() {
  const router = useRouter()

  // Controlled fields for the login form.
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  function clearFormError() {
    if (formError) setFormError("")
  }

  // Email/password login handler.
  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    setFormError("")

    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password) {
      const message = "Please enter your email and password."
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

    setIsSubmitting(true)

    try {
      const { error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        // /dashboard redirects to the buyer or seller dashboard by role.
        callbackURL: "/dashboard",
      })

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again."
        setFormError(message)
        toast.add({
          title: "Login failed",
          description: message,
          type: "error",
        })
        return
      }

      toast.add({
        title: "Logged in successfully",
        description: "Welcome back to PixelMart! Opening your dashboard...",
        type: "success",
      })
      // Role-aware landing: /dashboard redirects to /dashboard/buyer or
      // /dashboard/seller using the logged-in user's role.
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while logging in."
      setFormError(message)
      toast.add({ title: "Login failed", description: message, type: "error" })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Google sign-in handler.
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
          title: "Google login failed",
          description: error.message || "Could not start Google login.",
          type: "error",
        })
      }
    } catch (error) {
      toast.add({
        title: "Google login failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while starting Google login.",
        type: "error",
      })
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <section
      id="login"
      className="flex flex-col rounded-[22px] border border-[#e6e8f2] bg-white p-6 text-[#0f1d3a] shadow-[0_8px_30px_rgba(15,29,58,0.06)] sm:p-8"
    >
      {/* Centered logo + heading */}
      <div className="flex flex-col items-center text-center">
        <Logo
          className="gap-2.5"
          pixelClassName="text-[#0f1d3a]"
          imageClassName="h-11"
          wordmarkClassName="text-[26px]"
        />
        <h2 className="mt-4 text-[27px] leading-tight font-extrabold tracking-tight text-[#0f1d3a] sm:text-[29px]">
          Welcome Back!
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Log in to access your PixelMart account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-4"
      >
        {/* Email address */}
        <div className="space-y-1.5">
          <Label
            htmlFor="login-email"
            className="gap-0.5 text-[12.5px] font-semibold text-[#0f1d3a]"
          >
            Email Address <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="login-email"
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

        {/* Password */}
        <div className="space-y-1.5">
          <Label
            htmlFor="login-password"
            className="gap-0.5 text-[12.5px] font-semibold text-[#0f1d3a]"
          >
            Password <span className="text-red-500">*</span>
          </Label>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              clearFormError()
            }}
          />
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
          disabled={isSubmitting || isGoogleLoading}
          className="mt-1 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-white shadow-md shadow-brand/25 hover:bg-brand/90 disabled:opacity-70"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogIn className="size-4" />
          )}
          {isSubmitting ? "Logging In..." : "Log In"}
        </Button>

        <AuthDivider />

        {/* Google sign-in */}
        <GoogleButton
          onClick={handleGoogleAuth}
          loading={isGoogleLoading}
          disabled={isSubmitting}
        />

        {/* Switch to registration */}
        <p className="text-center text-[12.5px] text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-bold text-brand hover:underline"
          >
            Register here
          </Link>
        </p>
      </form>

      {/* Security note below the form */}
      <div className="pt-3">
        <div className="flex items-start gap-3 rounded-xl bg-[#f2f4fc] p-4">
          <ShieldCheck
            className="mt-0.5 size-8 shrink-0 text-brand"
            strokeWidth={1.7}
          />
          <div>
            <p className="text-[13px] font-bold text-[#0f1d3a]">
              Simple &amp; Secure Access
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">
              Sign in to buy digital products, manage your seller store, or
              administer the platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
