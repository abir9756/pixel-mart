<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# pixelmart

JavaScript-only Next.js 16 + React 19 + Tailwind v4 + shadcn/ui (`base-nova`) starter. Source is `.js`/`.jsx` (no TypeScript, no `tsconfig.json`); `app/` has only `layout.jsx` and `page.jsx`. There are no tests, CI, or env vars yet.

## Commands

- `npm.cmd run dev` — Turbopack dev server (default in Next 16, no flag needed).
- `npm.cmd run lint` — ESLint CLI; `next lint` no longer exists.
- `npm.cmd run format` — Prettier over `**/*.{js,jsx,mjs}`.
- `npm.cmd run build` / `npm.cmd run start` — production build/serve.
- No test runner or typecheck script. Verify with `build`, `lint`, and a quick `dev` check.
- On this Windows machine `npm.ps1` is blocked by execution policy — call `npm.cmd` (and `npx.cmd`) instead of `npm`.
- Don't reintroduce TypeScript files, `tsconfig.json`, or `@types/*`. `build` still prints "Running TypeScript" because `typescript` remains a transitive dependency; ignore it.

## Known pre-existing lint failures

`npm run lint` reports two `react-hooks/set-state-in-effect` errors that are already in the tree:
`components/ui/carousel.jsx:62` and `hooks/use-mobile.js:11`. They come from generated shadcn code — don't rewrite those components just to silence them, and don't treat lint as clean baseline.

## UI conventions (differ from a typical shadcn/Radix setup)

- Primitives are `@base-ui/react`, not Radix. Compose with `render={<Button … />}` instead of `asChild`.
- Import `cn` from the `cn` package (`import { cn } from "cn"`), not `@/lib/utils`. Every file in `components/ui` does this; `lib/utils.js` only re-exports it.
- Keep the `data-slot="…"` attribute on wrapper elements — styles and `has-[>[data-slot=…]]` selectors depend on it.
- Add components with `npx shadcn@latest add <name>`. `components.json` pins style `base-nova`, `tsx: false` (emits `.jsx`), RSC, lucide icons, and aliases `@/components/ui`, `@/lib`, `@/hooks`. Adding a component can add dependencies.
- Tailwind is CSS-first: there is no `tailwind.config.*`. Tokens live in `app/globals.css` (`@theme inline`, `@custom-variant dark`, `@import "shadcn/tailwind.css"`). Don't add a JS Tailwind config.
- Dark mode is class-based through `next-themes` (`components/theme-provider.jsx`); pressing `d` toggles it.

## Structure

- Alias `@/*` maps to the repo root (`./*`), not `src/` — configured in `jsconfig.json`; there is no `src/` directory.
- `app/layout.jsx` wires Geist fonts (`--font-sans`, `--font-mono`) and `ThemeProvider`.
- `app/page.jsx` composes the home page from `components/home/*` sections; all copy, prices and creators are dummy data in `lib/home-data.js` (replace that file to wire real data).
- Brand colors are CSS tokens in `app/globals.css` (`bg-brand`, `bg-ink`); don't hardcode orange/navy hex values.
- `public/images/pixelmart-hero.png` is the only image asset — product thumbnails are generated gradients + lucide icons, and creator/testimonial avatars are initials.
- `components/ui/` is generated shadcn code; `components/theme-provider.jsx` is the only app-level component.
- `lib/highlighter.jsx` is a singleton Shiki highlighter (github-light/github-dark, JS regex engine). Languages are lazy-loaded and must be registered in the `languages` map (plus `aliases`); unlisted languages return `null`. `hooks/use-highlighted-code.js` re-tokenizes only appended lines using Shiki grammar state.

## Next.js 16 gotchas

- `middleware.js` is now `proxy.js` (no TypeScript files in this project).
- `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` are async — `await` them.
- Bundled version-matched docs: `node_modules/next/dist/docs/` (index at `llms.txt`). Prefer them over memory.

## Instruction files

- The `nextjs-agent-rules` block above is rewritten by `next dev`; leave it in place.
- `CLAUDE.md` is just `@AGENTS.md`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
