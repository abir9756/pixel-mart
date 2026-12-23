// Two-column layout for the /register page (matching the reference):
// dark brand panel on the left, the "Create Your Account" card on the right.
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel"

export function AuthLayout({ children }) {
  return (
    <main className="min-h-svh bg-[#f4f5fc] p-2.5 sm:p-3 lg:p-3.5">
      <div className="mx-auto grid max-w-[1320px] gap-3 lg:min-h-[calc(100svh-1.75rem)] lg:grid-cols-[0.78fr_1fr]">
        {/* Left: dark brand / marketing panel */}
        <AuthBrandPanel />

        {/* Right: registration card */}
        {children}
      </div>
    </main>
  )
}
