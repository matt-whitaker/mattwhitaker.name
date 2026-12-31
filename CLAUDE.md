# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository structure

This is the `mattwhitaker.name` monorepo:

- `packages/www` — the main personal website: a single-page **Astro** site with Tailwind v4 and a little GSAP, built around a long-form resume. This is what the rest of this document describes.
- `packages/resume` — the resume's content as plain JS data (`@mattwhitaker.name/resume`, a workspace www depends on): `profile`, `experience`, `education`, plus the flat `tech`/`expertise` lists. It also ships the resume section's stylesheet (`style.css`: the `--color-resume-*` tokens and every `.resume-*` class), which www's `style.css` imports right after Tailwind. Job entries mirror the printed resume maintained in the separate `job-search` repo's `resume` package; the current entry's callouts, the break `callouts` tags and the per-entry `skills` are the site's own copy, so a refresh from the printed resume is a merge, not an overwrite.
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

The homepage is a **digital resume**: not a rendering of the printed one, but a web-native, long-form section that happens to share its palette and type. It is the primary content of the site; the hero (the headshot, name, a bullet-separated line of roles and the blurb in the top half — the headshot filling the left third with a slanted right edge from `md`, a full-width strip over the text below it — and the Mount Si photo in the bottom half) introduces it, a pinned **Life** section (where I'm from, and three off-the-clock projects) follows it, and contact and the footer close the page. Where the printed resume condenses for space, the site has room — the current situation gets its own block, career breaks sit in the timeline as peers with callout tags, and skills live on the entry they belong to rather than in one global list.

`src/components/` and `src/motion/` also hold **parked** components from the site's earlier splash-page form (a stack wheel, a pinned career folder, project/archive card grids, the old PNW photo parallax and Emwhit equalizer sections whose copy now lives in Life, a standalone social footer). They are hidden, not deleted: their imports and inits are commented out in `index.astro` and `main.js`, and this document does not describe them. If one is brought back, document it then.

## Architecture

### Astro: pages, layout, components

Static output only — no SSR, no client framework islands. The small amount of client-side work (hero load-in, nav styling, email copy, hash sync) is plain scripts, no framework.

- `src/pages/index.astro` assembles the homepage from one component per section (`src/components/`): Nav, Hero, Resume, Life, Contact, Footer. Hero and Resume sit in a `.overlap` wrapper for the overlap scroll (below).
- `src/pages/projects/[id].astro` and `src/pages/archives/[id].astro` build a detail page per entry of the `projects`/`archives` markdown collections (`src/content.config.ts`, `src/content/*/*.md`). These routes still build and ship even though nothing on the homepage links to them; the detail body renders through the `.rich-text` element selectors in `style.css`.
- `src/layouts/Layout.astro` owns the whole document: SEO meta (accepts `title`/`description`/`image` props with homepage defaults; canonical derives from `Astro.url.pathname`), JSON-LD Person schema, favicons/fonts, the FontAwesome kit, and the anti-flash script. **That script must stay `is:inline`** — it adds `.js-motion` to `<html>` before first paint so CSS can pre-hide the hero (`.js-motion [data-hero-item]` in `style.css`); deferred, the hero visibly flashes on load. Keep it in sync with the `gsap.to()` values in `src/motion/hero.js`.

`site.config.js` (package root) holds site-wide values: canonical `url`, `description`, contact/social links, the FontAwesome kit URL, fonts, and `navLinks`. Nav links are deliberately root-relative (`/#resume`, not `#resume`) so they work from detail pages; on the homepage they behave identically.

The sitemap is generated at build by `@astrojs/sitemap` (`public/robots.txt` points at `sitemap-index.xml`); a `filter` in `astro.config.mjs` drops specific routes. Don't hand-maintain a `public/sitemap.xml`.

### The Resume section

`src/components/Resume.astro` renders the data from `@mattwhitaker.name/resume`. It has no heading of its own; everything sits in `[data-resume-body]` under gold labels:

- **Current** — whatever entry ends in `Current`, isolated above the history so the present situation (a break, today) reads on its own. It renders `compact`: no date line, no rail or marker, body flush left.
- **Work History** — the rest, as a timeline (`.resume-timeline`). Both lists render through `ResumeEntry.astro`: each entry is a rail-bordered body; the date line runs between the company name and the role line, and a gold calendar marker (`src/icons/calendar.svg`, Lucide) sits on the rail at that date line, masked with paper so the rail passes behind it. Brand art sits **on the name line**, via `entry.logo`: a `mark` (square glyph) goes before the name text; a `wordmark` replaces the name text (with an `sr-only` copy for assistive tech: `logo.alt` when the web name differs from the resume's, e.g. "Slalom" for "Slalom Consulting"); both together put the mark first. The files are `src/icons/logo-*.svg`, brand colors kept, class-based fills inlined so two marks on one page can't recolor each other. `logo-concur.svg` is the "Concur" lettering cut out of the SAP Concur lockup and filled with `currentColor` (the lockup sets it in black; here it takes the heading's gray), paired with the SAP mark. Logos under the date column were tried and dropped: mixed shapes at one size read unevenly. Entries butt together with no gap so the rails read as one line; spacing comes from the body's bottom padding. Career breaks in the history are **muted** (`muted` prop → `.resume-entry--muted`: tertiary/ghost text, ghost marker), with a descriptor line and blurb and no expandable bullets. An entry's `callouts` render in place of its `skills` when present; the 2024 sabbatical's are empty for now, pending being referenced elsewhere on the site.
- Each entry's detail sits behind a native `<details>` toggle (`.resume-more`). For **roles** that is the blurb, the skill chips and the bullets, so the scan path is just name, dates and title; for breaks the blurb (and any callouts) stay visible and only bullets fold, since their descriptor line is the point. No JS is involved; keep it that way. Every role gets the toggle even with no `highlights`, since the blurb and chips live there; a break with no `highlights` renders none.
- **Skills** are chips per entry (`entry.skills`, `.resume-chip--sm`, inside the toggle on roles). The data package still exports the flat `tech`/`expertise` lists for the printed resume; the site doesn't render them.
- **A row of cards** (`.resume-card`, a responsive grid) below the timeline. The cards are **invisible** — no border, fill or shadow; the grid alone does the layout. Education is the first card, with the UW block W (`src/icons/logo-uw.svg`, kept in its brand purple/gold) at the left; the row is meant to grow (each card carries its own gold label).
- **Contact** is its own component (`Contact.astro`) after Life, in the page palette. It carries `id="contact"` (the hero's "Get in touch" target) and the click-to-copy email (`data-copy-email`, handled by `motion/contact.js`). It is a `<div>`, not a `<section>`, on purpose — `hash-sync.js` only observes `section[id]`, so `#contact` never claims the URL hash while scrolling.

Blocks and entries carry `data-resume-block` for the reveal in `motion/resume.js`, which is currently **switched off** (its import/init commented out in `main.js`).

### The overlap scroll

With motion, the page scrolls in layers rather than in flow (`.overlap` rules in `style.css`, `.js-motion` only; under reduced motion everything is plain flow). The hero is `sticky` inside the `.overlap` wrapper, so the resume (`relative`, paper-backed, higher z-index) scrolls over it while it stays put. The wrapper then ends a viewport early (`margin-bottom: -100vh`) and stacks above Life, so Life's pin engages while the resume's last screen is still over it, and the resume glides off to reveal it. `motion/life.js` holds its timeline for that viewport (`REVEAL`), and the section carries `data-pin-lead="1"` so `hash-sync.js` lands deep links and same-page anchor clicks (nav "Life") after the reveal rather than at the covered pin start. The three must agree: the margin, `REVEAL` and `data-pin-lead`.

### The Life section

`src/components/Life.astro` (`#life`, nav "Life") is two halves. The top is the Mount Si photo (`public/images/b-roll.jpg`, `object-left`, panned on scroll by `photo-pan.js`) with a translucent **bubble** on the right holding the Pacific Northwest copy. The bottom is a **stage** of three wall-to-wall panels, no gaps or rounding (`LifePanel.astro`, data in `src/data/life.js`: The Emwhit Project, BrewDocs, Nat 20 and Chill — the last is placeholder copy until written). Each panel carries three layers: `condensed` (title and tagline), `sliver` (vertical title) and `full` (tagline as heading, description, chips, link), over the item's image at low opacity under a scrim; an item without an image shows a FontAwesome glyph instead.

The photo block is half the viewport tall everywhere. Three layouts, chosen by CSS: with `.js-motion` absent (reduced motion) the panels stack below the photo in normal flow showing their full layer. With motion, `motion/life.js` pins the viewport-height section and scrubs a timeline. The stage is pinned to the bottom half: a row at 880px and up, a column below (where slivers are thin horizontal bars with the title). As the first panel expands the stage grows up over the photo (`STAGE_GROWN`: three quarters of the viewport on desktop, all of it on mobile) and the bubble fades out. Either way the timeline is: an opening hang on equal thirds, then for each panel in turn a slide (tweening `flex-grow`, 9 against the slivers' 1, and crossfading the layers) and a longer hang. The scroll budget is in viewport heights (`OPEN_HANG`, `HANG`, `MOVE`); the scrub is smoothed (`SMOOTHING` seconds of catch-up) so slides ease rather than snap; the pin releases into Contact. Every panel that isn't the expanded one, which on the opening thirds is all of them, is a menu item (`.life-panel--pickable`, toggled from the trigger's `onUpdate`): pointer cursor, a hover zoom on the art and title, and a click scrolls to just past where that panel has finished expanding. The breakpoint is the same 880px the parked pinned sections used.

### Icons

FontAwesome is loaded as a kit `<script>` in `Layout.astro` (`site.fontawesome`) and covers the LinkedIn/GitHub glyphs in the contact chips and footer, and the d20 on the Nat 20 panel. The `astro-icon` integration (with `@iconify-json/simple-icons`) is still installed only for the parked components.

### Styling: two palettes, one fluid root lever

The design system is the `@theme` block in `src/style.css`: colors, fonts, and a few extended tokens (`--text-2xs`, `--aspect-card`). Two palettes coexist:

- **The page**: two accent tokens with a strict split — `--color-accent` is for **fills, outlines, section headers and links** (button and pill backgrounds, timeline markers, borders, rings, the uppercase eyebrow labels, and the text of links, outline buttons and the resume's expander toggles, which underline only on hover); `--color-accent-line` is for **every other accent-colored text stroke** (pill labels, nav hover, icon hover). Pick the token by what it paints, never by which looks nicer in the spot. They draw from two named blues in the theme: `--color-blue` (`#1031b5`, vivid) feeds `--color-accent`, and `--color-blueash` (`#414654`, the "blueash-500" of the old printed resume's banner) feeds `--color-accent-line`. Paint with the accent tokens, not the named blues, so a swap stays one line. (The `#275A78` from the site's 2017 LESS palette was tried for fills and dropped.) Plus `--color-ink` and `--color-paper`. The `-soft` variants of both are derived via `color-mix()` for hover states, and `--color-paper` is white tinted with a touch of the fill accent.
- **The resume sub-theme** (defined in `packages/resume/style.css`, not here): `--color-resume-accent` (gold) and a gray text scale `--color-resume-{primary,secondary,tertiary,ghost,divider}`, mirrored from the printed resume. `.resume-body` is the **sub-theme boundary**: it rebinds both accents (and their `-soft` variants) to the gold, so `text-accent`/`text-accent-line`/`border-accent`/`bg-accent` utilities inside it render in the resume's accent while everything outside keeps the page's.

**The fluid root lever**: `html { font-size: clamp(...) }` scales from 100% to 125% between 400px and 1536px viewports, so spacing, type and container widths grow together with the viewport. Prefer this over adding breakpoint variants for pure size growth; breakpoints are for genuine layout-mode changes (flex-direction switches, grid column counts).

Reusable patterns are component classes: the `.resume-*` family (`label`, `timeline`, `entry__*`, `more`, `highlights`, `card`, `chip` and its `--sm` variant) lives in the resume package's stylesheet and anything resume-specific belongs there; www's `style.css` holds the `.life*` family (`__top`, `__bubble`, `__stage`, `-panel` and its layers, `-chip`, `-link`; the desktop rules sit under `.js-motion` and a 880px media query), `.btn` with its `--outline` variant (every button on the site: tight padding, 2px corners; `.life-link` is the same shape in the dark panels' colours), `.link` (inline text links, shared with `.rich-text a`) and `.rich-text` (the markdown-body style for detail pages). One-off layout stays as utility classes inline in the markup. The opacity convention at the top of the file is the one to follow: `/80` for body copy, `/60` for secondary text, `/50` for footer-only chrome; `/10` for structural borders, `/20` for interactive borders on dark backgrounds. Inside the resume body, prefer the `text-resume-*` scale over ink opacities.

### Motion conventions

Every animation respects `prefers-reduced-motion`: content is visible by default and only the motion-safe branch ever sets a hidden starting state.

`src/main.js` is the single entry point and calls each feature's own `init*()` function — no animation logic lives in components or `main.js` itself. Every `init*()` bails if its target isn't in the DOM, which is what makes the same bundle safe on detail pages (no hero). `initHashSync()` must stay last.

What's live:

- `hero.js` — the load-in: fades/slides `[data-hero-item]` elements up from the pre-hidden state the anti-flash script set. Also pans the hero photo (below).
- `photo-pan.js` — `panPhoto()`, shared by the hero and Life photos: with motion, CSS makes the image taller than its frame (140% and 150%) and the pan slides it up on scroll, scrubbed, so more of the lower photo is revealed as the page scrolls down. The hero's runs across the hero's own scroll; Life's runs in two legs, while the resume's last screen uncovers the photo (the back half of the reveal, since the frame is the top half of the section) and again after the pin releases until it has scrolled away, holding still through the pin (the ranges come from the pin trigger's numbers, so they are created after the pin; the second leg starts from the first's end value and must not render it early). Each caller's `PHOTO_PAN` is the yPercent that just uses up the overflow.
- `nav.js` — swaps the fixed nav between transparent (over the hero) and opaque-scrolled styling, cued by the resume's top reaching the top of the viewport (the sticky hero's own edges never cross anything); on pages with no resume (detail pages) it applies the scrolled treatment immediately. Also closes the mobile `<details>` menu after a link tap.
- `life.js` — the Life section's pin and panel scrub, motion-safe only (see above). It also marks the nav `nav--over-life` while the section is under it, which thins the nav's backdrop.
- `contact.js` — the click-to-copy email: writes to the clipboard and swaps the label to "Copied!" for two seconds; falls through to `mailto:` if the clipboard is unavailable.
- `hash-sync.js` — homepage-only (bails without `[data-hero]`). Scrollspy: the section crossing a line 30% down the viewport claims the hash without adding history entries (when several do, as with the sticky hero under the resume, the last in DOM order wins); the hash is stripped at the top of the page; a bottom-of-page clamp credits the last section on tall viewports. Deep links re-scroll after `window` load, landing a section's top just under the fixed nav, a pinned section at its pin start plus its `data-pin-lead`, and the hero at the page top (it is sticky, so its measured top is the viewport's once scrolled past and a native jump to it goes nowhere); every same-page anchor click is intercepted to land the same way. Section detection uses **IntersectionObserver**, not precomputed scroll ranges — it reads live geometry, so the `<details>` toggles changing page height can't put it out of step.
