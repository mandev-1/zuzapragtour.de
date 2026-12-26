# zuzapragtour.de — Single Source of Truth

How this repo actually works, verified against the code on **2026-10-09**. If this file and any other doc disagree, trust the code first, then this file. Update this file when you change how something works.

> **Other docs are partly stale.** `CLAUDE.md` still describes the old CRA / React Router / Helmet setup and the old `new:blog` flow. The `prague-tour-guide/*.md` docs (`DEPLOYMENT.md`, `NODE_VERSION_FIX.md`, `GERMAN_LANGUAGE_STATUS.md`, `TRANSLATION_AND_BLOG_COMPLETE.md`, `EMAIL_TO_BLOG_PIPELINE.md`, `README.md`) are from the CRA era and are historical only. See [Doc trust map](#doc-trust-map).

---

## 1. The business

- **Zuza Prague Tours**: the one-person private tour business of **Ing. Zuzana Manová**, a state-certified Prague guide since 1986, accredited by the Jewish Museum for the Jewish Quarter.
- **Audience:** German-speaking travellers (DE/AT/CH), mostly 45–70 and affluent. **German is the primary language**; English is secondary and uses British spelling.
- **Tours are exclusively in German** (owner, 2026-10-14). Never claim tours in English or Czech: not in UI copy, not in the English UI, not in JSON-LD (`availableLanguage`/`knowsLanguage` are `de` / `de`+`cs`), not in `llms.txt` / `llms-full.txt`. The English UI exists for reading only.
- **Voice:** formal German (*Sie*), understated luxury, **no emoji ever**, Material Symbols icons only.
- **Conversion:** enquiries come mainly by **email**, sometimes via the `/book` form (Netlify Forms). **Nobody writes on WhatsApp** (owner, 2026-10-14; matches the click data: 0 WhatsApp clicks on mobile 2026-10-06…14), although the site still pushes it as the main CTA in places (sticky bars). `/book` and `/contact` (`Contact.tsx`) have no WhatsApp bubble any more (removed 2026-10-14); on mobile (<768px) they show a bottom bar Anrufen · WhatsApp · TripAdvisor (area `contact-bar`) that hides while a text field has focus. Tour detail pages have a similar mobile bar (Diese Tour anfragen · Anrufen, area `tour-bar`), shown after the hero and hidden while the booking card is on screen. Both bars show below 900px; their footer clearance lives in `src/index.css`. `BlogPromo` is hidden on `/tours*`, `/book` and `/contact` (it pulled readers away from tours: 2 of 6 promo interactions on tour pages were clicks away, 2026-10-06…14). Phone also listed. Prices are "auf Anfrage" (on request). There is no online payment.
- **Reviews:** TripAdvisor is the main proof: **4,9 / 5 from 19 reviews** (confirmed by the owner 2026-10-12; update every place when it changes: `translations.ts` ×6, `BewertenPage.tsx`, `Contact.tsx`, `Tours.tsx`, `TourPage.tsx`, `KarlsbrueckePage.tsx`, the "Sterne Bewertung" stats in `Home.tsx` and `ZuzanaManovaPage.tsx`, and `seo.ts`, whose `getTourPageSchema` is currently unused). Also the Google Business Profile.
  - The three quotes on the homepage (`REVIEWS` in `Home.tsx`) and the one on `/prag/karlsbruecke` are real since 2026-12-26: Christian E and Ado (TripAdvisor), Christian (TourHQ, its only review). The earlier ones (Thomas K., Monika H., Familie Schneider) were samples; don't bring them back. Quote word for word.
  - Don't publish unsourced counts. "über 4.900 Gäste" and "514 Bewertungen" were removed. `TBD.md`'s "312 reviews" is wrong.
  - "4,9k Touren kuratiert" (stats on `/` and `/zuzana-manova`) is still unverified. `/bewerten` is the post-tour review funnel (QR code + follow-up email), focused on getting Google reviews. On mobile it opens with a short letter from Zuzana (`components/bewerten/ReviewLetter.tsx`, chosen from four versions), one filled Google button and TripAdvisor as a link, both on the first screen (Fold front too), with separate layouts for phone, Duo portrait and Duo landscape; the text asks for a review, not for five stars, and there is no star gate (Google policy). Desktop (`ReviewDesktop.tsx`): final text by the owner; red felt-pen heart by day, neon heart above the Castle from Prague sunset to sunrise or in dark mode (`config/daylight.ts`). Inspired by Václav Havel, whose signature with a heart is a trademark: own heart drawing only, no name. Google is the primary review profile.
- **Contact, domains and profile links** live in one place: `prague-tour-guide/src/brand.ts` (`BRAND`). Never hardcode them elsewhere.

## 2. Repo map

| Path | What it is | Status |
|---|---|---|
| `prague-tour-guide/` | **Public site**: Next.js 16 App Router, static export | live, main work area |
| `admin/` | **Admin CMS** (Vite + React SPA + Netlify Functions) at `admin.zuzapragtour.de` | live |
| `netlify.toml` (root) | Netlify config for the **public** site (base `prague-tour-guide`) | live |
| `.handoffs/0001…0007` | Archived design handoffs (implemented) + the Astro migration plan (0007, deferred) | reference |
| `design_handoff_*/` (root) | Newer design handoffs: `.dc.html` prototypes + README | reference; `design_handoff_karlsbruecke_prager_burg` is **not implemented yet** |
| `lang-graph/` | Python LangGraph SEO agent: Search Console → Claude brief → email (weekly). Model hardcoded in `report.py` (`claude-sonnet-4-6`) | **never set up** as of 2026-10-09: no `.env`, no service-account key, no cron or container |
| `image-compressor/` | Node script for compressing images before they go into `public/images` | tool |
| `zuzapragtour.de-Coverage-Drilldown-*` | Search Console coverage export (CSV) | data |
| `TBD.md` | Owner's backlog: `/book` conversion ideas, platforms (Viator/GYG/Google), SEO keywords | backlog |
| `urls-links-2026-25-04.md` | SEO action list from 2026-04-25 | backlog, partly done |
| `WEBSITE_QUESTIONS.md` | Original Q&A with Zuzana (bio facts, tours, payment) | source facts |
| `.ssot/SSoT.md` | this file | |

**Git:** remote `github.com/mandev-1/zuzapragtour.de` (private). The working and deploy branch is **`zuzapragtour.de`** (also the default branch). `pragkenner.de` is a second brand's branch, **last touched 2026-04-22 and far behind**. `main`, `redesign`, `1.1.0` and `copilot/*` are old.

## 3. Public site (`prague-tour-guide/`)

### Stack
- **Next.js 16 App Router with `output: 'export'`**: fully static HTML in `out/`, `images.unoptimized`, `trailingSlash: false`.
- React 18, TypeScript, Tailwind 3 (pinned to `^3.4.19`; a bulk bump to v4 broke every page with a 500, fixed 2026-12-26: v4 needs `@tailwindcss/postcss` and a config/CSS migration), Framer Motion. Fonts via `next/font/google` in `app/layout.tsx` (Italiana for the display/LCP text, Libre Caslon, Cormorant, Inter Tight, Hanken Grotesk, EB Garamond, Newsreader, plus legacy Noto Serif and Plus Jakarta). Only Italiana is preloaded.
- Design tokens: `src/styles/site-tokens.css` (CSS vars: ivory/paper, ink, burgundy `#6B1F2A`, blue `#11457E`…) and `tailwind.config.js`. Fonts are owned by `next/font`; don't redefine `--font-*`.
- `app/*/page.tsx` are thin wrappers that set `metadata` / `generateMetadata` and render a `'use client'` screen from `src/screens/`.

### Routes
`/`, `/tours`, `/tours/[slug]` (EN + DE slug per tour), `/blog`, `/blog/[slug]` (EN slug + optional DE slug), `/sehenswuerdigkeiten-prag` (pillar page from `content/pages/`), `/prag/karlsbruecke` (landing page, see below), `/zuzana-manova`, `/contact`, `/book`, `/bewerten`, `/privacy`, `/terms`.
Generated: `/sitemap.xml` (`app/sitemap.ts`), `/robots.txt` (`app/robots.ts`, disallows `/book` `/privacy` `/terms`), `/llms.txt` (`app/llms.txt/route.ts`, built from tours + journal; `public/llms-full.txt` is hand-written), `/stats-catalog.json` (titles for the admin stats dashboard).

### Commands (run in `prague-tour-guide/`)
```bash
npm run dev          # generate-journal + next dev
npm run build        # prebuild → next build → postbuild
npm run gen:journal  # regenerate src/utils/journalGenerated.ts from content/
npm run thumbs       # public/images/thumbs/ (macOS sips)
npm run images       # public/images/sized/ AVIF+WebP (ffmpeg libsvtav1 + sips + cwebp)
```
- **prebuild:** `generate-thumbnails.cjs` → `generate-responsive-images.cjs` → `generate-journal.cjs`.
- **postbuild:** `ping-sitemaps.js` (Google/Bing sitemap ping + IndexNow; key file `public/5cb4…txt`).
- **Don't run `npm run build` while `npm run dev` is running.** They share `.next/` and the dev server breaks.
- Netlify builds on **Linux**: the thumbnail and responsive-image scripts **skip there**. So `public/images/thumbs/`, `public/images/sized/` and `src/data/responsiveImages.json` **must be generated on a Mac and committed**.
- No test suite exists (the `npm test` in CLAUDE.md is gone).

### Language (DE/EN)
- Custom system, no i18n library. `src/context/LanguageContext.tsx` → `useLanguage()` → `{ language, setLanguage, t }`. The default is `de`; the choice is stored in `localStorage['zpt.lang']` and applied **after mount**.
- UI strings: `src/utils/translations.ts` (`{ en, de }` per key, ~2300 lines). Tour copy lives here too (`tour.<id>.*`).
- Article text is **not** in `translations.ts`. It goes through `src/utils/postText.ts`, which reads legacy `blogTranslations.ts` and generated `journalGenerated.ts`, so that only journal pages download the article bodies.
- **Consequence:** prerendered HTML is always German. English `<title>` tags exist via `generateMetadata`, but the English body text appears only client-side. (Measured in `.handoffs/0007----astro-migration/`.)

### Content: two article systems side by side

**A) Journal (CMS, the current way)**: `content/journal/<slug>.json` and `content/pages/<slug>.json`
- Schema: `src/types/journal.ts` (`JournalArticle`, `Block`). **Must stay byte-identical to `admin/src/types/journal.ts`** (it currently is).
- Block types: `p`, `h2`, `h3`, `quote`, `callout`, `image`, `costTable`, `list`, `facts`, `faq` (also emitted as FAQPage JSON-LD), `chapter`, `factcheck`, `myth`, `overview`, `gallery`, `cta`, `links`, `map`, `ornament`.
- **Rule (decided 2026-10-09): every article in `content/` is German-only.** That means `languages: ["de"]`, no `en` text, and **one German `slug` with no `slugDe`**. A German-only article with two slugs serves the same German page at two self-canonical URLs, which is duplicate content. When a draft gets published, drop its English text. When an English slug gets retired, add it to `redirectFrom` + a 301 in `netlify.toml` (done for Strahov and Waldstein).
- `Localized` = a plain string (same in both languages) or `{ de, en? }`. The schema still allows English; the rule above is a content decision, not something the code enforces.
- `layout: 'v2'` = facelift template (serif section headings; CTA and "Weiterlesen" are blocks; no author footer or related grid).
- `status`: `published` | `draft` | `scheduled` (goes live when its `date` arrives, **at the next build**). Drafts never reach the public output.
- Pipeline: `scripts/generate-journal.cjs` → `scripts/render-blocks.cjs` renders blocks to HTML that matches `src/styles/blog-content.css` → writes `src/utils/journalGenerated.ts` (`journalPosts`, `journalContent`, `journalPages`). **That file is generated; never edit it by hand.**
- Map blocks become `<div data-jmap>` placeholders, which `src/utils/journalMaps.ts` turns into Leaflet + CARTO maps (key in `src/config/maps.ts`, kept in sync with `admin/src/lib/maps.ts`).
- Current state: 39 journal files. **8 are published, all German-only.** The 31 drafts are legacy posts migrated by `html-to-blocks.cjs` and still carry `de+en` + English text, because the converter zips both languages. Until a draft is published, the legacy version (with its English URL) keeps serving that post.
- The filename must equal the `slug` (`<slug>.json`): the admin reads and writes by that name.
- `redirectFrom` on an article must be mirrored as a 301 in root `netlify.toml` (example: the winter merge into `/blog/prag-im-winter`).

**B) Legacy posts (hand-authored)**: 37 entries in `src/utils/blogData.ts` (`rawBlogPosts`) with HTML in `src/utils/blogTranslations.ts` (`blog.postN.*`).
- `blogData.ts` merges `journalPosts` into `blogPosts`. `BlogPostPage` renders both the same way.
- To migrate one post: `node scripts/html-to-blocks.cjs --post=N [--dry-run]` writes a draft JSON, which you finish in the admin.
- `npm run new:blog` still scaffolds a **legacy** post. **Prefer creating new articles as journal JSON** (in the admin, or by hand in `content/journal/`).
- `scripts/import-dc-article.py` is a one-off importer for `.dc.html` design prototypes into journal JSON. Re-running it overwrites later edits.

### `/prag/karlsbruecke` (landing page)
- **A 1:1 port of `design_handoff_karlsbruecke_prager_burg`**, not the article template.
  - Markup: `src/screens/KarlsbrueckePage.tsx`. Styles: `src/styles/karlsbruecke-landing.css` (`kb-` classes, the prototype's exact values). Route + metadata + Article/FAQPage JSON-LD: `app/prag/karlsbruecke/page.tsx`.
  - Copy is hard-coded German, verbatim from the handoff. The FAQ array feeds both the page and the JSON-LD.
- **Deviations the handoff itself asks for:**
  - the site's `Header`/`Footer` (the footer's dark band replaces the design's band),
  - a real castle photo instead of the dashed placeholder.
- **Owner changes on top of the handoff (2026-10-09):**
  - Forbes-like contrast: white page; bold Newsreader (600) headlines in near-black `#121212` instead of thin Italiana; body text `#1F1F1F` at 1.15rem; larger, bolder sans labels; a byline with avatar, underlined name, date and a rule underneath; grey rules `#DDD`.
  - Blue accents (`#11457E`): kicker, labels, fact-card values and top border, route box, quote rule.
  - Burgundy stays on buttons, the headline accent and the CTA block.
  - All colours are variables at the top of `karlsbruecke-landing.css`.
- **Mobile sticky bar** (Tour anfragen · WhatsApp · E-Mail): pure CSS, below 768px only. `body:has(.kb-bar)` adds 96px bottom padding so the bar doesn't cover the footer. `BlogPromo` is hidden on `/prag/*` so they don't overlap.
- **CTAs** go to `/book?tour=Karlsbrücke und Prager Burg#contact-title`, so the form arrives pre-filled.
- **Images:**
  - hero: `images/hero/prague-hero-{640,1080,1600}.webp` + `prague-hero-1600.jpg` (fallback and share image), made from `prague-hero.jpg` (William Zhang, Unsplash): bridge and castle at dusk. It replaced the handoff's `vltava-bridges-hero` at the owner's request on 2026-10-09,
  - bridge block: `web/charles-bridge-night-empty-lesser-town-towers-4x5.webp`, a 4:5 crop of the Pixabay photo by luboshouska (empty bridge at night, both Kleinseite bridge towers),
  - castle block: `web/charles-bridge-from-top-…rainhard2-prague-7594788_1920.webp` (Pixabay), the view from the bridge tower over the bridge to the castle, cropped with `object-position: 40% 50%`.
- **Listed in** `app/sitemap.ts` and `app/llms.txt/route.ts` (static entries). It is linked from `/sehenswuerdigkeiten-prag` and "Was kann man in Prag machen".
- **Next 16** (2026-12-26): `params` is a Promise, so `await params` in pages and `generateMetadata`. Without it, tour and article pages lose their title, description and JSON-LD but still return 200. `sitemap.ts`, `robots.ts` and route handlers need `export const dynamic = 'force-static'` because of `output: 'export'`.
- Don't add `export const dynamicParams = false` to dynamic routes. With `output: 'export'` it isn't needed, and in `next dev` it causes a bogus 500 "missing generateStaticParams()".

### Tours
`src/data/tours.ts`: six tours (`castle`, `oldtown`, `custom`, `hidden`, `german`, `havel`). Each has an EN `slug` and a DE `slugDe`. All copy goes through translation keys in `translations.ts`.

### Images
- Everything is in `public/images/` (+ `hero/`, `web/` optimized WebP, `thumbs/` and `sized/` generated).
- **Every new image needs a row in `public/images/ZDROJE.md`** (source, date, licence). The file is in Czech and has naming rules: `<desc>-<source>-original-name__<orig>.jpg`. Credit goes in a block's `credit` / the article's `heroCredit`. Images that require a credit must not go on tour cards or the homepage, because no credit is shown there. Compress to ~200–400 KB.
- Jewish Museum photos (`blog-jewish-quarter*`) require a copyright credit to the Jewish Museum in Prague.
- `<ResponsivePicture>` (`src/components/site/ResponsivePicture.tsx`) + `scripts/generate-responsive-images.cjs`: add an image to the script's `IMAGES` list to get AVIF/WebP `srcset`s. *(New as of 2026-10-09, still uncommitted.)*

### SEO
- Per-page metadata via the Next `metadata` / `generateMetadata` API. Article JSON-LD comes from `src/utils/seo.ts` (`getArticleSchema`, including FAQ and `about`).
- hreflang: bilingual posts link DE↔EN slugs; German-only posts carry `de` only.
- `www` → apex, and `zuzapragtours.de` (plural) → `zuzapragtour.de`, are 301 redirects (`netlify.toml`, `public/_redirects`).
- `/images/ZDROJE.md` and `/images/README.md` are forced to 404 in production.

### Homepage A/B test (ended 2026-12-26)
- Below 900px, A led to the enquiry form and B (`HomeMobileV2`) to WhatsApp, 50/50, comparable since 2026-10-15. The owner had it removed on 2026-12-26 (live once deployed). **`HomeMobile` (A, form-led) stays**: it is the new luxurious mobile homepage the owner commissioned; B is only in git (last in `85e79ca`). The same day the owner asked for **one big WhatsApp button** in its first screen on phones (<600px, `WhatsAppButton`); the Duo keeps "Anfrage senden" + "Touren", and the sticky bar keeps phone + form.
- **No proven winner.** The owner first read it as a WhatsApp win, but the site-wide export has no A/B split. 2026-10-06 to 12-26: 556 visits, 23 with contact (4.1 %), 10 **sent** forms, 12 WhatsApp **clicks**, 5 e-mail clicks, 1 phone click. Since 10-15: 440 visits, 19 with contact (4.3 %), 9 forms, 10 WhatsApp, 3 e-mail, 1 phone. How many WhatsApp clicks became messages is unknown.
- Low traffic was the bigger limit: about 11 visits a day in the second half of October, about 4 in December. 31 October (52 visits, 0 contacts) looks like bots or own visits.
- The counts stay in the Netlify Blobs store `ab-home`, read by `ab-results.mjs` (needs header `x-ab-key` = `STATS_KEY`) for the admin's "Pro agenta" export. Nothing writes to it any more.

### iPhone Duo layout (2026-12-26)
- Tailwind variants `duo:` (unfolded landscape, 890×626) and `duo-tall:` (portrait, 626×890) live in `tailwind.config.js`; keep `DUO_QUERY` in `src/config/duo.ts` in sync. They sort before `min-[…]`/`sm:` variants, so overriding those needs `duo:!…`.
- Landscape is an open book: two pages, gutter on the fold, photos full-bleed to the edges. Wrappers become `duo:contents` so both pages share one grid. The first version (padded two columns) was rejected as not good enough.
- `/book` and `/contact` (`Contact.tsx`): the whole form fits one spread, the thank-you is its own spread. The bottom contact bars are hidden on Duo.
- Upright (`duo-tall:`) the enquiry is a letter with gaps, `src/components/contact/LetterEnquiry.tsx`, picked by the owner from four versions (book, two steps with photos, letter, Zuzana first). An earlier compact form in two columns was not good enough. The letter does not ask for a phone number. Goal: best conversion for German guests, so "Unverbindlich anfragen", free, and a data note with a link.
- The owner likes the landscape form as it is.
- The owner wants the letter on the **Galaxy Z Fold 8** too. Front display 416×657 = Tailwind variant `fold:` (`/book`, `/contact` only; also in `src/index.css`). It checks the device ratio (≥3/5) as well as the window, so ordinary phones never switch to it. Tuned for sent enquiries: button on the first screen, "Nur Name und E-Mail sind nötig", tinted gaps, reply time under the button. On every device the header drops "Tour buchen" on `/book` and `/contact`, because it leads to that very page (owner). Unfolded (about 816×616, derived from 2448×1848 at 3×) it uses `duo:` / `duo-tall:`, whose minimum height is 680px because of the browser bars.
- `/zuzana-manova`: the owner wanted the portrait seen better. Landscape: it fills the left page and stays while the text scrolls. Upright: it opens the page edge to edge (50svh). Enquiry button and phone are on the first screen. On Duo these parts skip the fade-in.
- The form sits above the summer light on every device (`.enquiry-form` in `site-premium.css`), so nothing drifts over the fields.
- To see 890×626 without the device, load the page in an iframe of that size; the preview can only change the width.
- After submit, `Contact.tsx` scrolls up with `behavior: 'instant'` on all viewports. Smooth did not work: the page height changes at that moment and cancels it.
- The homepage on Duo is `HomeMobile` (next section).

### Mobile homepage (2026-12-26)
- Goal set by the owner: mobile must feel "most luxurious", closer to how.studio, for well-off seniors and expats from DE/AT/CH. Desktop is fine and stays as is.
- Three directions were tried (light "Galerie", dark "Abend", letter "Dopis"). The owner picked **the dark full-screen hero from Abend with everything below it from Galerie**. The other parts were deleted.
- `src/components/home-mobile/HomeMobile.tsx` + `parts.tsx` show below 900px (phones and Duo). `Home.tsx` is desktop only now, its earlier Duo spreads were removed.
- `src/styles/home-mobile.css` restyles the shared header on this page (invisible over the hero, floating panel after it) and hides the site footer.
- Rules: Newsreader Light + Hanken Grotesk only, burgundy as the only accent, one coloured button on the first screen ("Tour buchen" in the header is plain text), text at least 16px, tap targets at least 48px, WhatsApp only as the hero button on phones.
- Hero photo: street lamp with the castle on phones and upright Duo, Old Town Square on the Duo in landscape. The Old Town tour card uses another photo of the square so the hero is not repeated.
- Tour cards: owner wants maximum click-through. Each card shows an outlined "Tour ansehen" button (the whole card is the link; outlined so the sticky bar keeps the only filled one), length on the photo, and on the Fold front display one whole card fits between header and bar.
- Tour page hero (`TourPage.tsx`): the owner called thin text on a busy photo (a gravestone) horrible. Below 900px nothing is written on the photo; name, facts, Zuzana with the rating, the enquiry button and the reply time are under it, all on the Fold's first screen. No "Tour buchen" in the mobile header on `/tours/…`: it opened the form without the tour. Photos in `src/data/tourPhotos.ts` are shared with the cards and the `/tours` overview (`Tours.tsx`), which uses the same short names, `GuideNote` and outlined buttons. Below 820px the overview ends with one contact block (WhatsApp, enquiry, phone); the footer's dark band is hidden there.
- The closing section ("Bereit, Prag zu entdecken?") repeats the desktop one on the owner's wish: same bridge photo, burgundy overlay, gold line and text, set in the mobile typefaces.
- `SantaHat` (`parts.tsx`) sits on the hero's "Touren" button (on phones on the WhatsApp button) from 1 December and comes off on Three Kings' Day (6 January), on the owner's wish. Dates in `src/config/season.ts`.
- Mobile menu (`src/components/MobileMenu.tsx`, all pages below 1024px): the owner called the old white list ugly. Now a full-screen evening photo (Castle steps, `blog-night-prague-min.jpg`) with very large page names at the bottom, "Tour buchen" and the phone number. In landscape from 760px it is split like a book, photo left, menu right. The current page is in italics (an underline ran into the dots of "Über"). The close button says "Schließen" in words. No WhatsApp.
- `HomeHeroPicture` (desktop hero) loads nothing below 900px. `loading="lazy"` was tried against that and dropped: the first screen stayed dark for too long.

### Desktop homepage tours section (2026-12-26, four versions, owner has not picked yet)
- The owner asked for a complete upgrade of "Jede Tour beginnt mit Ihrer Neugier" (`#tours`, from 900px). `src/components/home-tours/` holds four versions behind the Gui switch `touren`; visitors still get the original list in `Home.tsx`. When one is picked, delete the others, the switch, their CSS in `src/styles/home-tours.css` and the state that only the original uses.
- `leporello` (fold-out strip, one panel opens), `buehne` (dark stage, photo of the active tour), `salon` (picture gallery with brass frames and lamps), `grossformat` (large light cards with buttons, like mobile and `/tours`).
- All use the short names and places of the mobile cards; the rest of the SEO title is `sr-only` in the H3. Keep `id="tours"`: menu links and statistics use it.
- Weak points of the original: SEO titles on three lines, small thin text, photos of 502–747 px, no visible button.
- `havel-tour.jpg` is only 747 px wide. The new versions use the CC0 photo of the National Museum at night, where the Havel tour starts. Mobile, `/tours` and the tour page still have the old one.
- Hover effects must not change widths or heights: Chrome counts it as layout shift (the first Leporello with `flex-grow` scored about 0.1 per hover). Use transforms and clips.

### Winter and summer mode (2026-12-26)
- Owner's wish: snowflakes and mulled wine over the winter, and the whole site switches to summer mode at the end of February. Winter = 1 December to the last day of February, summer = the rest of the year (the 1 December start was our choice, not the owner's). Dates live only in `src/config/season.ts` and go by the visitor's clock, because the site is a static export.
- `SeasonLayer` (canvas): a few snowflakes over the first screen of the homepage in winter, drifting golden light over the first screen of every page and in the mobile menu in summer. It scrolls away so nothing moves over long texts. Flakes are slightly blue, because white ones vanished or looked like rings on the cream pages.
- The first snow (dense, on every page and in the menu) was far too intense for the owner. From two calmer versions they picked "Pár vloček": about a quarter of the flakes, smaller, slower and fainter, on the homepage only. Snow behind the hero text with scroll parallax was the one not picked. Don't add snow to other pages or the menu.
- `SeasonNote`: mulled wine → `/blog/prag-im-winter`, lager → `/blog/waldstein-garten-prag`. The summer, spring and garden overview articles are still drafts; link `/blog/prag-im-sommer` once it is published. The line is mood, not an offer: drinks are not part of the tours.
- Photos do not change with the season.
- Look at the other season with `?saison=sommer` / `?saison=winter` (lasts for the tab), `?saison=auto` ends it.

### Own analytics (anonymous, no cookies)
- `src/utils/analytics.ts` + `AnalyticsTracker` record page views, clicks (whatsapp/phone/email/form/tour…), enquiries, copied email or phone, time on page and read depth. Data goes to `POST /api/track` (`netlify/functions/track.mjs`) and the Blobs store `site-stats`.
- `GET /api/visits?from&to` (`visits.mjs`, max 45 days, needs header `x-stats-key` = `STATS_KEY`) feeds the admin dashboard "Kliky a poptávky" (Czech UI).
- To stop counting your own visits: open any page once per browser with `?track=off` (`?track=on` undoes it).

### AdSense
- Publisher `ca-pub-4497386236985187`. The verification meta tag is always present.
- The loader only runs when Netlify env `ADSENSE_ENABLED=true` (read at build time, so you must redeploy). Slot IDs in `src/config/adsense.ts` are empty, so placeholders show. See `docs/adsense.md`.

### Second brand: pragkenner.de
- `src/config/siteBrand.ts` reads `NEXT_PUBLIC_SITE_BRAND`. Root `netlify.toml` sets it to `pragkenner` for the branch `pragkenner.de`. `brand.ts` claims to be the "per-branch" file.
- In practice that branch is ~6 months behind and not maintained. Treat pragkenner as dormant unless told otherwise.

## 4. Admin CMS (`admin/` → admin.zuzapragtour.de)

- **Separate Netlify site** from the same repo: base `admin`, publish `dist`, own `admin/netlify.toml`, `noindex`, `X-Frame-Options: DENY`.
- Vite + React 18 + TS. Single user, password gate (`login` / `session` / `logout` functions, HMAC cookie via `netlify/lib/auth.mjs`).
- **Saving an article = a commit** of `prague-tour-guide/content/journal/<slug>.json` via the GitHub Contents API (`netlify/lib/github.mjs`). The commit triggers a rebuild of the public site. In local `netlify dev` it writes the files on disk instead (`netlify/lib/store.mjs`).
- Features:
  - block editor (DE + per-article EN), MapBuilder (Leaflet), image picker and media library, tours list
  - "Aus Stichwörtern" AI draft (`generate-article.mjs`, Anthropic API, default model `claude-sonnet-4-6`, override with `ANTHROPIC_MODEL`)
  - reviews panel (Google Places)
  - stats dashboard (proxy to the public site's `/api/visits`). Its "Pro agenta" button (`stats/agentExport.ts`) downloads one anonymous JSON for an AI agent: all visits since 2026-10-06, totals, the finished A/B test (`/api/ab-results`) and what the numbers mean. Add site changes that affect the numbers to `zmenyNaWebu` there.
- Env (admin site): `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPO=mandev-1/zuzapragtour.de`, `GITHUB_BRANCH=zuzapragtour.de`, `STATS_KEY` (same value as on the public site), optional `ANTHROPIC_API_KEY`/`ANTHROPIC_MODEL`, `GOOGLE_PLACES_API_KEY`/`GOOGLE_PLACE_ID`.
- Local dev: `cd admin && ADMIN_PASSWORD=test SESSION_SECRET=dev npx netlify dev` → http://localhost:8888
- **UI: "Zuza Control Center"** (since 2026-10-21), built from the concept `zuza-control-center-v2.html` (repo root, the visual reference).
  - Czech chrome: dark grouped sidebar (Pracovní prostor · Správa webu · Systém), sticky topbar with ⌘K quick search (sections + articles), eyebrow + title intro; on phones a bottom tab bar + drawer. Shell: `admin/src/components/admin/AdminShell.tsx`; state: `AdminSuite.tsx`.
  - **URL routes** (since 2026-10-23, `admin/src/lib/route.ts`): `/` přehled, `/analytika[/zive|obsah|tlacitka|navstevy|zdroje|whatsapp|tury]`, `/poptavky`, `/clanky?stav=…&hledat=…`, `/clanky/<slug>` (editor, `?jazyk=en`), `/clanky/novy`, `/media`, `/prohlidky`, `/hodnoceni`, `/ab-test`, `/rezervace`, `/klienti`, `/nastaveni`; `?obdobi=7|90|365` on overview and analytics. Back/forward, refresh and ⌘-click into a new tab work; leaving the editor with unsaved changes asks first. Netlify rewrites **only these prefixes** to `index.html` (`admin/netlify.toml`); never add a catch-all `/*`, it breaks `netlify dev`. A new route needs a prefix there too.
  - **Přehled** (`Overview.tsx`) is the start page. All numbers are real: metric cards, chart, sources and activity come from the anonymous tracking via `stats/statsData.ts`, the "Vyžaduje pozornost" list also from the articles. Nothing is demo data.
  - "Analytika webu" and "Poptávky" embed the stats dashboard (`StatsDashboard` with `embedded`, its own sidebar hidden; sub-views synced with the shell via `view`/`onView`). "Poptávky" = its Formuláře view; enquiries themselves still arrive by e-mail / Netlify Forms.
  - Rezervace, Klienti and Nastavení are marked PLÁN and show `PlannedModule.tsx` (what exists today, what the module will do). No backend yet.
  - Theme: `admin/src/styles/tokens/admin-theme.css` overrides the site tokens. Palette since 2026-10-23 is **red, white and blue** (Czech flag): blue `#11457E` primary (buttons, charts, links; the `--burgundy` token now holds this blue), red `#D7141A` accents (logo, active-nav marker, dots, title period), navy `#0E2340` sidebar, white ground; Inter, larger radii. Semantic reds (errors, falling numbers) and greens stay. UI headings use `--font-title`; the article editor canvas keeps the site serifs on purpose (it previews the public page). The stats view gets the same palette from the `THEME` step in `admin/scripts/convert-dc-template.py`; regenerate `DashboardView.tsx` with that script, never hand-edit it.
  - Panel internals (editor, media, reviews, tours, generator, dialogs) still have German labels; shell, overview, article list and login are Czech.
- UI rules: z-index ladder content 10 < sticky bars 50 < modal 60 < toast 90 (stats drawer/palette 100/120). No emoji.

## 5. Deploy and environment

- **Public site:** Netlify, repo-linked. Root `netlify.toml`: base `prague-tour-guide`, `npm run build`, publish `out`. Pushing to `zuzapragtour.de` deploys.
- Public site env: `STATS_KEY` (or legacy `AB_RESULTS_KEY`), `ADSENSE_ENABLED`, `NEXT_PUBLIC_SITE_BRAND` (pragkenner branch only).
- Netlify Forms: the `contact` and `booking` forms are declared hidden in `app/layout.tsx`. Submissions show up in the Netlify UI.
- Functions (`prague-tour-guide/netlify/functions/`): `track`, `visits`, `ab-results` (live), `health` and `ingest` (**placeholder stubs**; `ingest` runs every 10 minutes via `[[scheduled]]` and does nothing).
- Edge function: `inject-meta` (**live but stale**, see below).

## 6. How-tos

**Publish a new article**
1. Create it in the admin (or write `content/journal/<slug>.json` by hand).
2. Add the images to `public/images/` and a row to `ZDROJE.md`.
3. Set `status: published`.
4. If it was edited by hand: run `npm run gen:journal` and check it with `npm run dev`, then commit and push.
5. Hand-written edits must follow `src/types/journal.ts`.

**Change UI text:** edit `src/utils/translations.ts`, filling both `en` and `de`.

**Change contact info or profile links:** `src/brand.ts`.

**Add or change a tour:** `src/data/tours.ts` + the `tour.<id>.*` keys in `translations.ts`. Run `npm run images` if it uses a new image.

**Merge or rename an article URL:** set `redirectFrom` in the JSON **and** add a `[[redirects]]` 301 in root `netlify.toml`. Rename the file to the new slug, and update internal links (`grep -r "/blog/<old>" content src`).

**Publish a migrated draft:** set `languages: ["de"]`, delete the `en` values, keep only the German slug (use the old `slugDe` as `slug`, drop `slugDe`, rename the file). Add the old English slug to `redirectFrom` + `netlify.toml`, then set `status: published`. The legacy twin disappears automatically.

**Implement a design handoff:** the handoff README is the spec. `.dc.html` files are references to rebuild, not code to paste. Reuse `Header`/`Footer`, the `SiteUI` primitives (`Kicker`, `ULink`, `Btn`, `SHELL`), the tokens and `t()`.

## 7. Known issues (verified 2026-10-09)

1. **`inject-meta` edge function overwrites current titles with stale ones.**
   - It runs on every HTML page and rewrites `<title>`, description, OG and canonical from `netlify/edge-functions/route-meta.json`.
   - That file was generated on 2026-09-19 by `scripts/generate-route-meta.cjs`, which is **no longer part of the build**.
   - Live example: `/` serves "Zuzana Manová | Deutschsprachige Prag-Expertin…" instead of the title in `app/page.tsx`.
   - Live example: `/blog/strahov-monastery-prague` serves the old English title "Strahov Monastery: Quiet Views, Library, and Lore | Zuza Prague Tours".
   - Likely fix: remove the edge function (Next now emits correct metadata) or regenerate the JSON from current data.
   - Link previews (WhatsApp etc.) are affected too: change `og*` text or images in **both** the page metadata and `route-meta.json`. The shared card is `BRAND.shareImage` (`public/images/share-zuzana-prag.jpg`, 1200×630), a headless Chrome screenshot of `design/share-card/share-card.html`.
2. ~~Placeholder OG tags in `app/layout.tsx`~~: **fixed 2026-10-09** (not deployed until pushed). The `your-site.com` placeholders are removed; every page now has a single set of OG tags from its own metadata.
3. **All article text ships as JS** (~614 KB chunk), and English is not in the static HTML. This is the motivation for the deferred Astro migration (`.handoffs/0007----astro-migration/`, ~4–6 dev days).
4. `ping-sitemaps.js`: Google's sitemap ping endpoint was retired in 2023, so that part is a no-op. IndexNow still works.
5. `scripts/generate-sitemap.js` is unused (`app/sitemap.ts` replaced it). `blogData.ts` still contains a fake "API" stub (`blogApi`, `exportBlogPostToJSON`) that nothing uses.
6. **macOS `sips` sometimes writes AVIFs that Chrome draws as fully transparent** (found 2026-10-09). The file loads and has the right size, but no pixels show. It happened with `charles-bridge-statue-1280/-1920` (the homepage closing-section backdrop vanished) and `prague-castle-1077` (castle tour card). The `charles-bridge-morning-fog…` 1280/1920 AVIFs (homepage quote band) were re-encoded the same way as a precaution on 2026-12-26. Those three were re-encoded with ffmpeg (`libsvtav1`, `-crf 32`) and now render. Since 2026-12-26 `scripts/generate-responsive-images.cjs` encodes AVIF with ffmpeg (even dimensions only, Chrome rejects odd ones). A preview that loaded a broken file may keep showing it from cache.

## 8. Open work and backlog

- **In progress (uncommitted as of 2026-10-09):** responsive AVIF/WebP images (`ResponsivePicture`, `generate-responsive-images.cjs`, `public/images/sized/`) plus edits to journal JSON, `Home*.tsx` and `ZDROJE.md`.
- **Done 2026-10-09:** `design_handoff_karlsbruecke_prager_burg`, live as `/prag/karlsbruecke` after push (1:1 port, see §3). The handoff checklist also asks for links from the tours index and a homepage "keyword section". The homepage has no such section yet, and the tours-index link is not done.
- **Deferred:** Astro migration (0007). Email-to-blog `ingest` pipeline (stub only).
- **Backlog:** `TBD.md` (`/book` form dropdowns, photo, sticky WhatsApp, listings on Viator/GetYourGuide/Google Business Profile, keyword list) and `urls-links-2026-25-04.md` (SEO items; the noindex/robots part is done).
- Finish the 31 draft journal migrations, or delete the ones that won't ship.

## Doc trust map

| Doc | Trust |
|---|---|
| Code | highest |
| this file | verified 2026-10-09 |
| `admin/README.md` | accurate |
| `public/images/ZDROJE.md` | accurate, required to maintain |
| `docs/adsense.md` | accurate |
| `.handoffs/0007…/README.md` | accurate analysis, plan deferred |
| `design_handoff_*/README.md`, `.handoffs/000x` | design specs; implemented unless noted in §8 |
| `CLAUDE.md` | **stale** (describes CRA); the image-licence rule is still valid |
| `prague-tour-guide/*.md`, `public/images/README.md` | **historical** (CRA era / old paths) |
