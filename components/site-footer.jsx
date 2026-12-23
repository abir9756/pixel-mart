// Dark site footer: brand blurb, link columns, contact details, newsletter and
// the legal bottom bar. Social glyphs are inline SVG because lucide-react no
// longer ships brand icons.
import { ArrowRight, Clock, Mail, MapPin } from "lucide-react"

import { Logo } from "@/components/logo"
import { quickLinks, supportLinks } from "@/lib/home-data"

// Inline brand glyphs for the social row.
const socialLinks = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    path: "M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.29-.04-1.27-.12-2.42-.12-2.4 0-4.03 1.46-4.03 4.15v2.26H7.5V14h2.74v8h3.26Z",
  },
  {
    label: "X",
    href: "https://x.com",
    path: "M17.53 3H21l-7.19 8.21L22 21h-6.56l-5.14-6.7L4.4 21H1l7.69-8.78L1.5 3h6.72l4.65 6.13L17.53 3Zm-1.15 16h1.9L7.7 4.9H5.66L16.38 19Z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    path: "M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z",
  },
  {
    label: "WhatsApp",
    href: "https://whatsapp.com",
    path: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.4-.5c.1-.1.2-.3.3-.5s0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 2.6 1.1 2.6.7 3.1.7.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.4-.3Z",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: "M4.98 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.75V21h-4v-5.6c0-1.34-.03-3.07-1.9-3.07-1.9 0-2.19 1.45-2.19 2.96V21H9V9Z",
  },
]

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr_1.6fr]">
          {/* Brand + socials */}
          <div>
            <Logo inverted />
            <p className="mt-4 text-sm text-white/60">Create. Share. Earn.</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="grid size-8 place-items-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-brand hover:text-brand-foreground"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-4"
                  >
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <FooterColumn title="Quick Links" links={quickLinks} />

          {/* Support links */}
          <FooterColumn title="Support" links={supportLinks} />

          {/* Contact details */}
          <div>
            <h3 className="text-sm font-semibold">Contact Us</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-white/40" />
                support@pixelmart.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-white/40" />
                Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-white/40" />
                24/7 Support
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold">
              Subscribe to our Newsletter
            </h3>
            <div className="mt-4 flex items-center gap-2 rounded-full bg-white/10 p-1">
              <input
                type="email"
                aria-label="Email address for the newsletter"
                placeholder="Enter your email address."
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/40"
              />
              <button
                type="button"
                aria-label="Subscribe to the newsletter"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground transition-colors hover:bg-brand/90"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Legal bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/50 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 PixelMart. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <a href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </a>
            <span aria-hidden="true">|</span>
            <a href="/terms" className="transition-colors hover:text-white">
              Terms & Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

// Small helper for the two footer link columns.
function FooterColumn({ title, links }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm text-white/60">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="transition-colors hover:text-white">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
