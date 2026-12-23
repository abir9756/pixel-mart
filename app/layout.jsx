import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })
const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// Browser tab / SEO metadata for the marketplace.
export const metadata = {
  title: "PixelMart — Discover. Download. Create More.",
  description:
    "Premium digital products for creators, developers and dreamers — all in one place.",
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <ThemeProvider>
          {children}
          {/* Global toast viewport used by auth forms and other actions. */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
