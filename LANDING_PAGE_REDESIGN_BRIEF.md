# DPMN Landing Page Redesign — Context Brief

## What DPMN is
DPMN is a gamified e-commerce web app (student project, SDSC RDS summer internship, "team-hexagon"). It's a shopping site layered with game mechanics to make browsing/buying feel rewarding: in-app currency, XP, a weekly leaderboard with league tiers (Bronze→Emerald), friends, a daily card-flip minigame, a scavenger hunt, wishlists, and shipment tracking. Tagline currently used on the hero: *"No Cost, No Limits — Unlimited shopping with DPMN."* Footer tagline: *"Real-time shipping intelligence for your doorstep."* (These two taglines don't obviously agree — worth reconciling during the redesign.)

## Tech stack (must produce compatible output)
- **React 18 + TypeScript + Vite**, React Router v7 (`react-router-dom`), `framer-motion` for animation.
- Styling is a **mix**: Tailwind v4 (via `@tailwindcss/vite`, config lives in `frontend/src/app.css` using `@theme inline`) **plus** CSS Modules per-component (e.g. `LandingPage.module.css`, `Navbar.module.css`). New/redesigned components should follow whichever pattern fits — CSS Modules is the dominant pattern site-wide; Tailwind utility classes plus the `dpmn-*` component classes in `app.css` are also fair game.
- No component library (no shadcn/MUI/etc. actually wired up despite CSS var names that look shadcn-ish) — everything is hand-rolled.
- Lint: `oxlint`. Build: `tsc -b && vite build`.

## File locations that matter
- Landing page: `frontend/src/LandingPage.tsx` + `frontend/src/LandingPage.module.css`
- Shared nav: `frontend/src/components/Navbar.tsx` / `.module.css` (renders on every page — redesign should keep using it or extend it, not replace it silently)
- Global tokens/design system: `frontend/src/app.css` (Tailwind theme + `.dpmn-*` utility classes — **this is the closest thing to a design system in the repo**) and `frontend/src/index.css` (older/unused-looking token set, mostly vestigial from a starter template)
- Color constants (JS): `frontend/src/lib/dpmncoloring.ts`
- Reusable pieces already built: `ProductCatalog`, `ProductGrid`, `ProductCard`, `DailyCardFlip` (has a `DailyCardFlipPreview` teaser card), `LeaderboardView`, `LeagueProgression`, `BackgroundStickers` (animated drifting-cloud background using framer-motion), `Toast`, icon set in `components/icons.tsx`
- Routes: `frontend/src/App.tsx` — `/`, `/cart`, `/checkout`, `/login`, `/register`, `/products`, `/product/:id`, `/profile`, `/wishlist`, `/friends`, `/games`, `/track/:trackingNumber`, `/profile/purchase-history`, etc.
- Logo: `frontend/public/dpmn_logo.svg` / `frontend/src/assets/dpmn_logo.svg`

## Brand identity / design tokens (from `app.css`)
- **Primary color:** hot pink `#ff006d` (`--dpmn-pink` / `--primary`)
- **Full "DPMN rainbow" palette** (used for accents, badges, card borders, chart colors):
  - blue `#01befe`, gold `#ffdd00`, orange `#ff7d00`, pink `#ff006d`, lime `#adff02`, violet `#8f00ff`
  - `--dpmn-rainbow`: a linear-gradient across all six, used e.g. as the top stripe on the navbar
  - Each color has a "soft" translucent variant for tinted backgrounds (`--dpmn-*-soft`)
- **Neutrals:** background `#ffffff`, foreground `#17171a`, muted `#f0f0f5` / `#6e6e73`. Full dark-mode variant defined under `.dark` class.
- **Typography:** body font `Inter`; a distinct display font `"Bahnschrift SemiBold"` for headings (h1–h4), loaded via Google Fonts + `DM Mono` for mono. Bold, tight letter-spacing headings (h1: clamp(2.25rem,5vw,3.75rem), weight 800, letter-spacing -0.04em, line-height 0.98).
- **Radius:** one shared `--radius: 0.875rem` (14px) driving `--radius-sm/md/lg/xl` — cards, buttons, inputs all round consistently off this.
- **Shadows:** soft neutral shadows (`--shadow-sm/md/lg`) plus playful hard-offset colored "sticker" shadows (`--shadow-pink: 4px 4px 0 var(--dpmn-pink)`, etc.) used on colored card variants.
- **Motion:** three named easings — fast (150ms), standard (220ms), and "playful" (320ms cubic-bezier bounce). There's a whole `.dpmn-card-playful` hover system: cards lift, rotate a few degrees (varied per `.card-1`..`.card-4` so they don't all rotate the same way), and scale slightly on hover — this is a signature interaction of the brand, distinct from a plain lift-on-hover.
- **Existing utility classes to reuse rather than reinvent:** `.dpmn-page`/`.dpmn-page-narrow` (1200px container), `.dpmn-card` + `.dpmn-card-padded`, `.dpmn-card-interactive` / `.dpmn-card-playful`, `.dpmn-button` + color/size/shape variants (`.dpmn-button-primary`, `-pill`, `-large`, `-outline-*`), `.dpmn-badge-*`, `.dpmn-eyebrow` (uppercase kicker text), `.dpmn-shape-playful`/`-ticket` (asymmetric border-radius for a hand-crafted feel), `.dpmn-rainbow-border`/`-background`.
- **Vibe in one line:** playful, colorful, "dopamine hit" gamified retail — bold rounded sans headings, hot-pink CTAs, a full rainbow accent palette, hard-offset sticker shadows, and bouncy hover physics — but built on a clean white/near-black neutral base so it doesn't tip into clutter. Background has an optional animated "sky with drifting clouds" decorative layer (`BackgroundStickers`) used elsewhere in the app.

## Current landing page (what exists today, to critique/replace)
`LandingPage.tsx` renders, inside the shared `Navbar`:
1. **Hero section** — split layout: a dark gradient card (black→slate) with an `h1` "No Cost, No Limits" (gradient text fading into DPMN blue), a pink divider bar, a subhead, and a pink pill "Discover" button that smooth-scrolls down to a `#discover` section — next to a second card promoting the new Leaderboard feature ("Leaderboard Added!") with its own CTA to `/friends`. Two hero messages competing for attention is a known weak point.
2. **"Shop All Products"** — embeds the full paginated `ProductCatalog` (search/department-filter/grid/pagination), same component used on the dedicated PLP at `/products`, just unfiltered. This is effectively the whole product listing page inlined into the homepage.
3. **"Top Sellers"** — a 4-up grid of **placeholder/skeleton cards** (gray boxes, no real data wired up).
4. **"Discover"** — a horizontally-scrollable row of 7 more **placeholder cards**.
5. **"Back to School"** — another 4-up grid of **placeholder cards**.
6. **Footer** — dark, 3-column (brand blurb / Explore links (non-functional spans) / Contact info), rainbow-blue top border.

Known weaknesses worth flagging to the redesigner: three of six sections are unwired placeholder content; the hero has two competing CTAs/messages; embedding the entire paginated catalog on the homepage is unusual (most sites tease a handful of products and link out to `/products`); footer nav items aren't real links; no visible tie-in to the app's actual gamification hooks (currency, XP, streaks, daily flip, scavenger hunt) beyond one leaderboard callout card.

## Things the redesign should probably surface (features that exist in the app but aren't on the landing page)
- Daily Card Flip minigame (has a ready-made small teaser component: `DailyCardFlipPreview`)
- Scavenger hunt
- Friends / leaderboard / league tiers (Bronze→Emerald)
- Wishlist
- In-app currency balance (shown in navbar already)
- Shipment tracking by tracking number

## Constraints / must-preserve
- Must render `<Navbar activeItem="Home" />` at the top (shared across all pages — don't duplicate its nav/search/cart/account logic).
- Must keep working with `react-router-dom` `Link`/`useNavigate` patterns already in use.
- Site currently only really targets desktop widths well (`.contentWrapper` maxes at 1200px, `.productGrid` is a hard 4-column grid) — mobile responsiveness of the hero/sections is thin; the shared `Navbar` and `app.css` do have proper responsive breakpoints, so the redesign should match that level of care.
- Backend product API exists (`useProducts` hook, `GET` via `frontend/src/api/products.ts`) — real product data can be pulled in wherever placeholders currently sit instead of gray boxes.
- This is a student/portfolio project — feel free to be opinionated and bold rather than corporate-safe; the existing brand system already leans maximalist/playful.

## Suggested prompt framing for the redesign session
Give it: this brief, the current `LandingPage.tsx`/`.module.css`, `app.css` (design tokens), `Navbar.tsx` for what's already fixed at the top, and ask it to propose a hero that picks *one* clear message, replace placeholder sections with either real product data or genuine gamification teasers (daily flip, leaderboard, scavenger hunt), and keep using the `.dpmn-*` token/utility system so the new page still matches the rest of the app.
