"use client"

// Shared controls for the auth cards: password field with a show/hide toggle,
// the Google button and the "or" divider. Kept here so the Registration and
// Login forms stay short and easy to read.
import { useState } from "react"
import { Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// Shared input styling for the white auth cards. Colors are explicit so the
// cards keep the light reference look even when the site is in dark mode.
export const authInputClass =
  "h-10 rounded-[10px] border-[#dfe3f0] bg-white pl-9 pr-3 text-[13px] text-[#0f1d3a] shadow-none placeholder:text-[11.5px] placeholder:text-slate-400 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15 dark:bg-white dark:text-[#0f1d3a] dark:placeholder:text-slate-400"

// Password input: lock icon on the left, eye toggle on the right.
export function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  ...props
}) {
  // Local UI state only — controls whether the password is shown as text.
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
      <Input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={cn(authInputClass, "pr-10")}
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700"
      >
        {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </button>
    </div>
  )
}

// Multi-color Google "G" mark (inline SVG because lucide has no brand icons).
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.26v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.29V6.62H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.62l4.01 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  )
}

// White bordered "Continue with Google" button. Shows a spinner while the
// OAuth redirect is being started.
export function GoogleButton({ onClick, loading = false, disabled = false }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      disabled={disabled || loading}
      className="h-10 w-full rounded-[10px] border-[#dfe3f0] bg-white text-[13px] font-medium text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-900 disabled:opacity-70 dark:bg-white dark:text-slate-700 dark:hover:bg-slate-50"
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
      {loading ? "Connecting to Google..." : "Continue with Google"}
    </Button>
  )
}

// Horizontal rule with "or" centered between two lines.
export function AuthDivider() {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-[#e7e9f3]" />
      <span className="text-[11px] text-slate-400">or</span>
      <span className="h-px flex-1 bg-[#e7e9f3]" />
    </div>
  )
}
