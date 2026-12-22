# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository structure

This is the `mattwhitaker.name` monorepo:

- `packages/www` — the main personal website: a single-page **Astro** site with Tailwind v4 and a little GSAP, built around a long-form resume. This is what the rest of this document describes.
- `packages/resume` — the resume's content as plain JS data (`@mattwhitaker.name/resume`, a workspace www depends on): `profile`, `experience`, `education`, plus the flat `tech`/`expertise` lists. Job entries mirror the printed resume maintained in the separate `job-search` repo's `resume` package; the career-break callouts and the per-entry `skills` are the site's own copy, so a refresh from the printed resume is a merge, not an overwrite.
- `packages/blog` — the blog subsite (deployed alongside www at `/blog`; not currently wired into the root build).
- `packages/core` — shared reusable tools.
- `packages/assets` — shared static assets (not an npm workspace).

**Everything below is scoped to `packages/www`** — all relative paths (`src/...`, `astro.config.mjs`, etc.) are relative to that package's directory, not the repo root. If a task is actually about the blog or core packages instead, this document doesn't cover them.

Root-level scripts (`npm run build`, `npm run pack`) build the www workspace and `rsync` its `dist/` into a combined root `dist/` for deployment; CI (`.github/workflows/`) builds on every push and deploys to S3/CloudFront on `mainline`. Day-to-day: `cd packages/www && npm run dev` (Astro dev server at `localhost:4321`). There's no test suite or linter configured yet.

**Node version**: CI pins Node `24` (`NODE_VERSION`, set in both workflows) and there is no `.nvmrc` — run 24 locally for anything in `packages/www`.

**Dev-server gotcha worth knowing up front**: adding or removing a module import (or an npm dependency) *while `npm run dev` is running* can leave Vite serving stale optimized-dependency URLs. It surfaces as `Failed to fetch dynamically imported module` in the browser console, and because `main.js` imports GSAP, the whole chain silently dies — the clearest symptom is the hero never un-hiding (stuck at `opacity: 0`). Console is otherwise clean, so it's easy to misdiagnose as a code bug. The fix is a clean restart: `rm -rf node_modules/.vite && npm run dev`. `npm run build` is unaffected, so **build to sanity-check code, restart dev to actually view it.**

## Comments

Keep code decluttered — default to no comments. A comment earns its place only when it captures something the code itself can't: a top-level export's purpose/contract, or an extreme, non-obvious detail (a timing dependency, a workaround for a specific bug, an invariant that isn't visible from the code around it — the kind of thing this file's own "Things worth knowing" notes exist for). Don't comment what a well-named function, component, or block already says; don't narrate steps; don't leave changelog-style notes about what used to be there.

## The site's focus

The homepage is a **digital resume**: not a rendering of the printed one, but a web-native, long-form section that happens to share its palette and type. It is the primary content of the site; the hero introduces it and the footer closes it. Where the printed resume condenses for space, the site has room — career breaks are full-weight timeline entries with their own callouts, and skills live on the entry they belong to rather than in one global list.

`src/components/` and `src/motion/` also hold **parked** components from the site's earlier splash-page form (a stack wheel, a pinned career folder, project/archive card grids, a photo parallax, an equalizer, a standalone contact section). They are hidden, not deleted: their imports and inits are commented out in `index.astro` and `main.js`, and this document does not describe them. If one is brought back, document it then.

## Architecture

### Astro: pages, layout, components

Static output only — no SSR, no client framework islands. The small amount of client-side work (hero load-in, nav styling, email copy, hash sync) runs through plain bundled `<script>`s.

- `src/pages/index.astro` assembles the homepage from one component per section (`src/components/`): Nav, Hero, Resume, Footer.
- `src/pages/projects/[id].astro` and `src/pages/archives/[id].astro` build a detail page per entry of the `projects`/`archives` markdown collections (`src/content.config.ts`, `src/content/*/*.md`; `getStaticPaths` + `render(entry)`). These routes still build and ship even though nothing on the homepage links to them; the detail body renders through the `.rich-text` element selectors in `style.css`.
- `src/layouts/Layout.astro` owns the whole document: SEO meta (accepts `title`/`description`/`image` props with homepage defaults; canonical derives from `Astro.url.pathname`), JSON-LD Person schema, favicons/fonts, the FontAwesome kit, and two timing-critical scripts:
  - The **anti-flash script must stay `is:inline`** — it adds `.js-motion` to `<html>` before first paint so CSS can pre-hide the hero (`.js-motion [data-hero-item]` in `style.css`). If Astro bundles/defers it, the hero visibly flashes on load. Keep it in sync with the `gsap.to()` values in `src/motion/hero.js`.
  - `main.js` loads through a normal bundled `<script>` (deferred module) at the end of `<body>`.

`site.config.js` (package root) holds site-wide values: canonical `url`, `description`, contact/social links, the FontAwesome kit URL, fonts, and `navLinks`. Nav links are deliberately root-relative (`/#resume`, not `#resume`) so they work from detail pages; on the homepage they behave identically.

The sitemap is generated at build by `@astrojs/sitemap` (as `sitemap-index.xml` — the integration always emits the index format; `public/robots.txt` points there). Routes are auto-discovered; a `filter` in `astro.config.mjs` drops specific routes from the sitemap. Don't hand-maintain a `public/sitemap.xml`.

### The Resume section

`src/components/Resume.astro` renders the data from `@mattwhitaker.name/resume`. Its eyebrow and heading match the site's section chrome; everything under them sits in `[data-resume-body]`:

- **Summary** — a lede paragraph.
- **Experience** — a timeline (`.resume-timeline`): each entry is a date column beside a rail-bordered body with a gold dot. Entries butt together with no gap so the rails read as one line; spacing comes from the body's bottom padding. Career breaks render identically to jobs (descriptor line, blurb, skills, callouts) — a hollow dot is the only distinction. **This equal weight is deliberate**; don't reintroduce ghosted or de-emphasized styling for breaks.
- Every entry's bullets sit behind a native `<details>` toggle (`.resume-more`), leaving the meta, blurb and skill chips as the scan path. The summary label swaps on open via two spans and CSS; no JS. Entries with no `highlights` render no toggle.
- **Skills** are chips per entry (`entry.skills`, `.resume-chip--sm`). The data package still exports the flat `tech`/`expertise` lists for the printed resume; the site doesn't render them.
- **Education** reuses the entry layout.
- **Contact** closes the section and is where the standalone contact section went. It carries `id="contact"` (the hero's "Get in touch" target) and the click-to-copy email (`data-copy-email`, handled by `motion/contact.js`). It is a `<div>` inside the section, not a `<section>`, on purpose — `hash-sync.js` only observes `section[id]`, so `#contact` never claims the URL hash while scrolling.

Blocks and entries carry `data-resume-block` for the reveal in `motion/resume.js`, which is currently **switched off** (its import/init commented out in `main.js`).

### Icons

FontAwesome is loaded as a kit `<script>` in `Layout.astro` (`site.fontawesome`) and used via `<i class="fa-brands fa-…">` for the LinkedIn/GitHub glyphs in the contact chips and footer. The `astro-icon` integration (`icon()` in `astro.config.mjs`, with `@iconify-json/simple-icons`) is still installed for the parked components; it inlines SVGs at build time and **validates every `simple-icons:` slug**, so a wrong slug fails `astro build`.

### Styling: Tailwind v4, CSS-first, one fluid root lever

`src/style.css` *is* the Tailwind config — there's no `tailwind.config.js`. The design system lives in a single `@theme` block: colors, fonts, and a few extended tokens (`--text-2xs`, `--aspect-card`). Tailwind hooks in via `@tailwindcss/vite` in `astro.config.mjs`'s `vite.plugins` passthrough.

Two palettes coexist:

- **The page**: `--color-accent` (slate teal), `--color-ink`, and `--color-paper`. Two tokens are deliberately *derived* via native `color-mix()`: `--color-accent-soft` (accent lightened, for hover states) and `--color-paper` (white tinted with a touch of accent, so the background harmonizes with whatever accent is chosen). Changing the page's whole look is meant to be a one-line edit to `--color-accent`.
- **The resume sub-theme**: `--color-resume-accent` (gold) and a gray text scale `--color-resume-{primary,secondary,tertiary,ghost,divider}`, mirrored from the printed resume. `.resume-body` is the **sub-theme boundary**: it rebinds `--color-accent` (and `--color-accent-soft`) to the gold, so ordinary `text-accent`/`border-accent`/`bg-accent` utilities inside it render in the resume's accent while everything outside keeps the page's. This works because Tailwind v4 utilities reference `var(--color-accent)` rather than inlining the value — don't switch the theme to `@theme inline`.

**The fluid root lever**: `html { font-size: clamp(...) }` scales from 100% to 125% between 400px and 1536px viewports. Because Tailwind's entire scale (`--spacing`, every `--text-*`, `--container-*`) is rem-based, this one rule grows spacing/type/container-widths together continuously with viewport width, instead of needing `lg:`/`xl:` steps added to every element by hand. Prefer this over adding manual breakpoint variants for pure size growth; breakpoints are still the right tool for genuine layout-mode changes (flex-direction switches, grid column counts).

Reusable multi-property patterns live under `@layer components`, built from `@apply`'d utilities/theme tokens: the `.resume-*` family (`label`, `timeline`, `entry__*`, `more`, `highlights`, `chip` and its `--sm`/`--solid`/`--link` variants) and `.rich-text` (the markdown-body style for detail pages). One-off layout stays as Tailwind classes inline in the markup. A documented (comment-only — Tailwind can't enforce it) opacity convention sits at the top of the file: `/80` for body copy, `/60` for secondary text, `/50` for footer-only chrome; `/10` for structural borders, `/20` for interactive borders on dark backgrounds. Inside the resume body, prefer the `text-resume-*` scale over ink opacities.

Classes toggled from JS (e.g. the nav's scrolled styling) are picked up because Tailwind scans `src/motion/*.js` too — don't build class names by string concatenation or they won't be generated.

### Motion conventions

Every animation is guarded by `gsap.matchMedia()` against `(prefers-reduced-motion: no-preference)`, so content is visible by default and only the motion-safe branch ever sets a hidden starting state.

`src/main.js` is the single entry point: it registers `ScrollTrigger` once and calls each feature's own `init*()` function — no animation logic lives in components or `main.js` itself. Every `init*()` bails if its target isn't in the DOM, which is what makes the same bundle safe on detail pages (no hero). `initHashSync()` must stay last.

What's live:

- `hero.js` — the load-in: fades/slides `[data-hero-item]` elements up from the pre-hidden state the anti-flash script set.
- `nav.js` — swaps the fixed nav between transparent (over the hero) and opaque-scrolled styling; on pages with no hero (detail pages) it applies the scrolled treatment immediately. Also closes the mobile `<details>` menu after a link tap.
- `contact.js` — the click-to-copy email: writes to the clipboard and swaps the label to "Copied!" for two seconds; falls through to `mailto:` if the clipboard is unavailable.
- `hash-sync.js` — homepage-only (bails without `[data-hero]`). Scrollspy: the section crossing a line 30% down the viewport claims the hash via `history.replaceState` (no history spam); the hash is stripped at the top of the page; a bottom-of-page clamp credits the last section on tall viewports. Deep links re-scroll after `window` load, landing a section's top just under the fixed nav. Section detection uses **IntersectionObserver**, not ScrollTrigger ranges — it reads live rendered geometry, so it can't drift from layout changes (the `<details>` toggles change page height constantly).
