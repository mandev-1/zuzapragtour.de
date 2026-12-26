# zuzapragtour.de — Single Source of Truth

How this repo actually works. Last full check against the code: **2026-10-09**. Newer parts carry their own date, the latest **2026-12-26**. If this file and any other doc disagree, trust the code first, then this file. Update this file when you change how something works.

> **Other docs are partly stale.** `CLAUDE.md` still describes the old CRA / React Router / Helmet setup and the old `new:blog` flow. The `prague-tour-guide/*.md` docs (`DEPLOYMENT.md`, `NODE_VERSION_FIX.md`, `GERMAN_LANGUAGE_STATUS.md`, `TRANSLATION_AND_BLOG_COMPLETE.md`, `EMAIL_TO_BLOG_PIPELINE.md`, `README.md`) are from the CRA era and are historical only. See [Doc trust map](#doc-trust-map).

---

## 1. The business

- **Zuza Prague Tours**: the one-person private tour business of **Ing. Zuzana Manová**, a state-certified Prague guide since 1986, accredited by the Jewish Museum for the Jewish Quarter.
- **Audience:** German-speaking travellers (DE/AT/CH), mostly 45–70 and affluent. **German is the primary language**; English is secondary and uses British spelling.
- **Tours are exclusively in German** (owner, 2026-10-14). Never claim tours in English or Czech: not in UI copy, not in the English UI, not in JSON-LD (`availableLanguage`/`knowsLanguage` are `de` / `de`+`cs`), not in `llms.txt` / `llms-full.txt`. The English UI exists for reading only.
- **Voice:** formal German (*Sie*), understated luxury, **no emoji ever**, Material Symbols icons only.
- **Conversion:** enquiries come mainly by **email**, sometimes via the `/book` form (Netlify Forms). **Nobody writes on WhatsApp** (owner, 2026-10-14; matches the click data: 0 WhatsApp clicks on mobile 2026-10-06…14), although the site still pushes it as the main CTA in places (sticky bars). `/book` and `/contact` (`Contact.tsx`) have no WhatsApp bubble any more (removed 2026-10-14); on mobile (<768px) they show a bottom bar Anrufen · WhatsApp · TripAdvisor (area `contact-bar`) that hides while a text field has focus. Tour detail pages have a similar mobile bar (Diese Tour anfragen · Anrufen, area `tour-bar`), shown after the hero and hidden while the booking card is on screen. Both bars show below 900px; their footer clearance lives in `src/index.css`. `BlogPromo` is hidden on `/tours*`, `/book` and `/contact` (it pulled readers away from tours: 2 of 6 promo interactions on tour pages were clicks away, 2026-10-06…14). Phone also listed. Prices are "auf Anfrage" (on request). There is no online payment.
- **Reviews:** TripAdvisor is the main proof: **4,9 / 5 from 19 reviews** (confirmed by the owner 2026-10-12). When it changes, update every place (list checked 2026-12-26): `translations.ts` (7 keys), `Contact.tsx`, `contact/LetterEnquiry.tsx`, `Tours.tsx`, `TourPage.tsx`, `site/GuideNote.tsx`, `home-mobile/parts.tsx`, `KarlsbrueckePage.tsx`, the "Sterne Bewertung" stats in `Home.tsx` and `ZuzanaManovaPage.tsx`, and `seo.ts`, whose `getTourPageSchema` is currently unused. Also the Google Business Profile.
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
| `design_handoff_*/` (root) | Newer design handoffs: `.dc.html` prototypes + README | reference; `design_handoff_karlsbruecke_prager_burg` is implemented as `/prag/karlsbruecke` (§3), the folder ending in ` 2` is an identical copy |
| `zuzana_funnel_handoff/` | AIDA funnel handoff (storyboard, docx, `developer-handoff.md`), added 2026-10-14 | reference; not compared with the site |
| `gui/Untitled canvas/` | Gui canvas from 2026-12-26: drafts of German ads for 2–6 January (feed, story, banner), ad texts, a finance plan in Czech | drafts, uncommitted. The ads name prices while the site says "auf Anfrage" (§1), so don't copy them over. `assets/brand.md` describes the look of the ads (black, gold, Cormorant), not the site's tokens |
| `admin/.garden-files/`, `prague-tour-guide/.garden-files/` | Change notes for Dependency Garden, in Czech | **required**, see below |
| `lang-graph/` | Python LangGraph SEO agent: Search Console → Claude brief → email (weekly). Model hardcoded in `report.py` (`claude-sonnet-4-6`) | **never set up** as of 2026-10-09: no `.env`, no service-account key, no cron or container |
| `image-compressor/` | Node script for compressing images before they go into `public/images` | tool |
| `zuzapragtour.de-Coverage-Drilldown-*` | Search Console coverage export (CSV) | data |
| `TBD.md` | Owner's backlog: `/book` conversion ideas, platforms (Viator/GYG/Google), SEO keywords | backlog |
| `urls-links-2026-25-04.md` | SEO action list from 2026-04-25 | backlog, partly done |
| `WEBSITE_QUESTIONS.md` | Original Q&A with Zuzana (bio facts, tours, payment) | source facts |
| `.ssot/SSoT.md` | this file, the only SSoT. The `/ssot` skill's default path `.claude/.SSoT.md` is not used here | |

**Change notes:** every change in `admin/` or `prague-tour-guide/` needs a note in that folder's `.garden-files/notes/`. The rules are in the `AGENTS.md` and `.garden-files/README.md` next to it. The note's header becomes the commit message, its text goes into the patch notes.

**Git:** remote `github.com/mandev-1/zuzapragtour.de` (private). The working and deploy branch is **`zuzapragtour.de`** (also the default branch). `pragkenner.de` is a second brand's branch, **last touched 2026-04-22 and far behind**. `main`, `redesign`, `1.1.0` and `copilot/*` are old.

## 3. Public site (`prague-tour-guide/`)

### Stack
- **Next.js 16 App Router with `output: 'export'`**: fully static HTML in `out/`, `images.unoptimized`, `trailingSlash: false`.
- React 18, TypeScript, Tailwind 3 (pinned to `^3.4.19`; a bulk bump to v4 broke every page with a 500, fixed 2026-12-26: v4 needs `@tailwindcss/postcss` and a config/CSS migration), Framer Motion. Fonts via `next/font/google` in `app/layout.tsx` (Italiana for the display/LCP text, Libre Caslon, Cormorant, Inter Tight, Hanken Grotesk, EB Garamond, Newsreader, plus legacy Noto Serif and Plus Jakarta). Only Italiana is preloaded.
- Design tokens: `src/styles/site-tokens.css` (CSS vars: ivory/paper, ink, burgundy `#6B1F2A`, blue `#11457E`…) and `tailwind.config.js`. Fonts are owned by `next/font`; don't redefine `--font-*`.
- Smooth scrolling: Lenis runs on every page, set up in `src/components/ScrollToTop.tsx` (2026-12-26), and follows reduced motion. Scroll effects read the native scroll position and don't need the Lenis instance.
- `app/*/page.tsx` are thin wrappers that set `metadata` / `generateMetadata` and render a `'use client'` screen from `src/screens/`.

### Routes
`/`, `/tours`, `/tours/[slug]` (EN + DE slug per tour), `/blog`, `/blog/[slug]` (EN slug + optional DE slug), `/sehenswuerdigkeiten-prag` (pillar page from `content/pages/`), `/prag/karlsbruecke` (landing page, see below), `/zuzana-manova`, `/contact`, `/book`, `/bewerten`, `/privacy`, `/terms`, `/impressum` (2026-12-26, `noindex`, not deployed yet).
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
- Map blocks become `<div data-jmap>` placeholders, which `src/utils/journalMaps.ts` turns into Leaflet + CARTO maps (key in `src/config/maps.ts`, kept in sync with `admin/src/lib/maps.ts`). Since 2026-12-26 only after a click on "Karte einmal laden", see [Consent and privacy](#consent-and-privacy).
- Current state (2026-12-26): 40 journal files. **9 are published, all German-only.** The 31 drafts are legacy posts migrated by `html-to-blocks.cjs` and still carry `de+en` + English text, because the converter zips both languages. Until a draft is published, the legacy version (with its English URL) keeps serving that post.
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
- `<ResponsivePicture>` (`src/components/site/ResponsivePicture.tsx`) + `scripts/generate-responsive-images.cjs`: add an image to the script's `IMAGES` list to get AVIF/WebP `srcset`s. Photos that fill much of a large display also need a wide size there (up to 2560px, never above the original) and a `(min-width: 1600px)` entry in `sizes`.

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
- Goal set by the owner: mobile must feel "most luxurious", closer to how.studio, for well-off seniors and expats from DE/AT/CH. Desktop was fine for them as it was; displays from 1600px up got their own look later the same day (next section).
- Three directions were tried (light "Galerie", dark "Abend", letter "Dopis"). The owner picked **the dark full-screen hero from Abend with everything below it from Galerie**. The other parts were deleted.
- `src/components/home-mobile/HomeMobile.tsx` + `parts.tsx` show below 900px (phones and Duo). `Home.tsx` is desktop only now, its earlier Duo spreads were removed.
- `src/styles/home-mobile.css` restyles the shared header on this page (invisible over the hero, floating panel after it) and hides the site footer.
- Rules: Newsreader Light + Hanken Grotesk only, burgundy as the only accent, one coloured button on the first screen ("Tour buchen" in the header is plain text), text at least 16px, tap targets at least 48px, WhatsApp only as the hero button on phones.
- Hero photo: street lamp with the castle on phones and upright Duo, Old Town Square on the Duo in landscape. The Old Town tour card uses another photo of the square so the hero is not repeated.
- Tour cards: owner wants maximum click-through. Each card shows an outlined "Tour ansehen" button (the whole card is the link; outlined so the sticky bar keeps the only filled one), length on the photo, and on the Fold front display one whole card fits between header and bar.
- Tour page hero (`TourPage.tsx`): the owner called thin text on a busy photo (a gravestone) horrible. Below 900px nothing is written on the photo; name, facts, Zuzana with the rating, the enquiry button and the reply time are under it, all on the Fold's first screen. No "Tour buchen" in the mobile header on `/tours/…`: it opened the form without the tour. Photos in `src/data/tourPhotos.ts` are shared with the cards and the `/tours` overview (`Tours.tsx`), which uses the same short names, `GuideNote` and outlined buttons. Below 820px the overview ends with one contact block (WhatsApp, enquiry, phone); the footer's dark band is hidden there.
- The closing section ("Bereit, Prag zu entdecken?") repeats the desktop one on the owner's wish: same bridge photo, burgundy overlay, gold line and text, set in the mobile typefaces. Since 2026-12-26 it is a square on phones and 16:10 (at most 520px high) from 600px, no longer nearly a full screen, and it holds still for a moment (see Scroll pauses).
- `SantaHat` (`parts.tsx`) sits on the hero's "Touren" button (on phones on the WhatsApp button) from 1 December and comes off on Three Kings' Day (6 January), on the owner's wish. Dates in `src/config/season.ts`.
- Mobile menu (`src/components/MobileMenu.tsx`, all pages below 1024px): the owner called the old white list ugly. Now a full-screen evening photo (Castle steps, `blog-night-prague-min.jpg`) with very large page names at the bottom, "Tour buchen" and the phone number. In landscape from 760px it is split like a book, photo left, menu right. The current page is in italics (an underline ran into the dots of "Über"). The close button says "Schließen" in words. No WhatsApp.
- `HomeHeroPicture` (desktop hero) loads nothing below 900px. `loading="lazy"` was tried against that and dropped: the first screen stayed dark for too long.

### Homepage on large displays (2026-12-26, not deployed yet)
- The owner looks at the site at 2560×1440 and 3840×2160 and wanted it fine-tuned there, "beautiful, modern". At 2560px everything sat in a 1240px column with about 740px empty on each side, and labels were 9–12px. From three versions (Plátno, Magazín, Kino) they picked **Kino: every section is a scene from edge to edge**. The other two were never committed.
- **From 1600px up, and only the homepage** with its header, footer and consent bar. Below 1600px nothing changed, and the other pages still have the narrow column.
- All rules are in `src/styles/home-wide.css`, plain CSS, so the look is there from the first paint. They are scoped by `.home-premium-root`, which only `Home.tsx` has. The classes `hw-*`, `kicker`, `ulink`, `site-btn`, `stat` and `shell` in the markup are hooks for this file. They look unused in the components, don't delete them.
- `--u` is 1px in a 1600px window and 2.4px in a 3840px one. It also follows the height, so a low wide window doesn't get huge letters. Headlines and photos use it. The rem grows more slowly (16 to 27px), so text, gaps and icons follow on their own. `--edge` is the one margin for header, sections and footer.
- **Sizes in px don't grow with the rem.** The consent bar (`PrivacyControls.tsx`) and the review button in the footer therefore have their own rules in the file. Check every new shared part on `/` at 3840×2160. Without such a display, load the page in an iframe of that size, scaled down.
- Values that look arbitrary but aren't: the stage photo stays 36vw wide and the list at least 51rem (see §10), the quote is `max(116vh, 52vw)` high so that its text stays in the sky above the statues in very wide windows.
- The guest quotes come one after another like titles in a film (130vh of scroll). Windows lower than 580px and reduced motion keep three columns.
- **Photos that are too small for 4K:** the portrait is only 900px wide and gets drawn about 1600px wide, the guest photos are 1600px and the largest is drawn 1920px wide. Larger originals would help; ask the owner.

### Desktop homepage tours section & A/B test (2026-12-26, not deployed yet)
- The owner asked for a complete upgrade of "Jede Tour beginnt mit Ihrer Neugier" (`#tours`, from 900px) and put the two scroll-driven versions into an A/B test (50/50): **`a` = Leporello**, **`b` = Bühne / Večerní scéna**. The other two (picture gallery, large cards) are only in commit `f2a5ab0`.
- **Only desktop visitors who agreed to statistics are in the test.** Everyone else (declined, no answer yet, crawlers) sees `b` and is not counted. Expect a very small sample: in December the whole site had about 4 visits a day.
- **The browser draws the variant**, not the edge function: `syncAbToursAttribute` in `src/config/abTours.ts`, on `/` from 900px, as soon as the visitor agrees and without a reload. Nothing may be stored before that, and only the browser knows whether the desktop layout is visible. The cookie `zpt_ab_tours` keeps the result for 60 days.
- The edge function `netlify/edge-functions/ab-tours.ts` (`GET /`, `text/html` only; never touches Netlify Forms `POST /`) handles returning visitors who agreed and already have that cookie, and `?ab=` links. It writes `data-ab-tours="a|b"` onto `<html>` before first paint, so the section doesn't swap, and sets `Cache-Control: private, no-cache` + `Vary: Cookie`. Without the attribute, CSS shows `b`, so all six tour names stay visible.
- Preview links: `?ab=a|1|leporello` or `?ab=b|2|buehne|stage` shows a variant, even without consent. With consent it also sets `zpt_ab_tours_qa=1`, which keeps this browser out of the counts; `?ab=off` clears that and draws again.
- `HomeTours.tsx` keeps both panels during hydration to match the static export without flicker (CSS hides the inactive one and `loading="lazy"` skips its images), then unmounts the inactive panel after mount. Gui's local switch (`gui:variation:touren`, including `original`) still overrides locally.
- Events: `AbToursTracker.tsx` + `Contact.tsx` send anonymous counts (`visitor`, `view`, `tour_home`, `tour`, `form`, `email`, `call`, `whatsapp`, `enquiry`) to `POST /api/ab-tours-event` → Netlify Blobs store **`ab-tours`** (separate from the finished mobile test store `ab-home`). Read results via `GET /api/ab-tours-results` with header `x-ab-key: STATS_KEY` (the admin doesn't show this test yet, §7). Existing `site-stats` (`analytics.ts` → `track.mjs`) also tags visits with `v: a|b` from 2026-12-26 forward (keep that date boundary separate from the older mobile test). Disclosed in `PrivacyPage.tsx` (DE/EN).
- To stop the test: ship the winner and remove the loser, `ab-tours*`, `abTours.ts`, `AbToursTracker.tsx`, and the cookie disclosure in `PrivacyPage.tsx`. **`ENABLED = false` in the edge function doesn't stop it any more** (§7): the browser draws the variant and doesn't read that switch.
- `leporello`: a fold-out strip of photos unfolds as it comes into view, then the scroll opens one panel after another. `buehne`: a ticket glides down the list of tours and the photo changes from below.
- `scrollStory.ts` drives both. The section is sticky and about 100vh + 5.7 × 36vh long. It reads the native scroll, which Lenis moves, so it needs no access to the Lenis instance. It writes `--pos`, `--o0…--o5` and `--in`; CSS does the rest. When the scroll stops between two tours the nearer one opens; the page itself is never snapped. Mouse and keyboard take over until the next scroll; the mouse only after 16px, so a shaky hand changes nothing.
- Windows lower than 560px and reduced motion get an ordinary section with mouse and keyboard only.
- An `overflow: hidden` or `auto` parent would break the sticky section; use `overflow: clip`.
- All use the short names and places of the mobile cards; the rest of the SEO title is `sr-only` in the H3. Keep `id="tours"`: links and statistics use it.
- Weak points of the original: SEO titles on three lines, small thin text, photos of 502–747 px, no visible button.
- `havel-tour.jpg` is only 747 px wide. The new versions use the CC0 photo of the National Museum at night, where the Havel tour starts. Mobile, `/tours` and the tour page still have the old one.
- `prague-castle-best.jpg` shows scaffolding on the cathedral, right of the tower. The stage crops it out where the window allows.
- Hover and scroll effects must not change widths or heights: Chrome counts it as layout shift (the first Leporello with `flex-grow` scored about 0.1 per hover). Use transforms and clips.

### Scroll pauses (2026-12-26, not deployed yet)
- Two homepage sections hold still for a moment while the visitor scrolls on: the desktop reviews (`src/components/HomeReviews.tsx`, `src/styles/home-reviews.css`; 300–400px of scroll, 130vh from 1600px width, windows from 580px height) and the mobile closing section (`home-mobile/MobileClosing.tsx`, rules in `home-mobile.css`; 480–630px of scroll, from 540px height). Meanwhile soft light moves across, thin lines grow and a gleam crosses the stars or the button.
- They work like `scrollStory.ts`: the native scroll sets CSS variables (`--rv-*`, `--mc-*`), CSS does the rest with transforms and opacity. Reduced motion and lower windows get an ordinary section.
- The scroll distance is an `::after` block, not bottom padding: a sticky element only travels inside its parent's content box, so with padding it would let go too early.

### Winter and summer mode (2026-12-26)
- Owner's wish: snowflakes and mulled wine over the winter, and the whole site switches to summer mode at the end of February. Winter = 1 December to the last day of February, summer = the rest of the year (the 1 December start was our choice, not the owner's). Dates live only in `src/config/season.ts` and go by the visitor's clock, because the site is a static export.
- `SeasonLayer` (canvas): a few snowflakes over the first screen of the homepage in winter, drifting golden light over the first screen of every page and in the mobile menu in summer. It scrolls away so nothing moves over long texts. Flakes are slightly blue, because white ones vanished or looked like rings on the cream pages.
- The first snow (dense, on every page and in the menu) was far too intense for the owner. From two calmer versions they picked "Pár vloček": about a quarter of the flakes, smaller, slower and fainter, on the homepage only. Snow behind the hero text with scroll parallax was the one not picked. Don't add snow to other pages or the menu.
- `SeasonNote`: mulled wine → `/blog/prag-im-winter`, lager → `/blog/waldstein-garten-prag`. The summer, spring and garden overview articles are still drafts; link `/blog/prag-im-sommer` once it is published. The line is mood, not an offer: drinks are not part of the tours.
- Photos do not change with the season.
- Look at the other season with `?saison=sommer` / `?saison=winter` (lasts for the tab), `?saison=auto` ends it.

### Consent and privacy
- Added 2026-12-26, not deployed yet. **No statistics without consent.** `PrivacyControls` (in `app/layout.tsx`) asks once, "Cookies & Statistik", with two equal buttons, Ablehnen and Zustimmen. Closing it without an answer counts as Ablehnen; closing it later keeps the earlier answer. It doesn't open by itself on `/privacy`, `/terms` and `/impressum`. "Cookie-Einstellungen" in every footer (`LegalLinks`) opens it again.
- The answer is kept in the cookie `zpt_consent` (`v1.yes` / `v1.no`, 180 days). `AnalyticsTracker` and `AbToursTracker` only start after `v1.yes`, and the server drops events that come without it.
- To ask everyone again, for example because the statistics collect something new, change `v1` in all four places: `src/utils/consent.ts`, `netlify/functions/track.mjs`, `netlify/functions/ab-tours-event.mjs`, `netlify/edge-functions/ab-tours.ts`.
- Declining or withdrawing deletes the A/B cookies and the visit ID, in other open tabs too.
- Never recorded: anything inside `data-no-track` and anything copied inside a form. An enquiry event names the tour only if it is one of ours.
- **The consent covers our own statistics only, so nothing may load from another company before a click.** TripAdvisor is a local card with a link. Maps and YouTube videos in articles first show "Karte einmal laden" / "Video einmal laden" (`offerContent` in `src/utils/journalMaps.ts`). `BlogPostPage` turns every iframe `src` into `data-external-src`, so the static HTML loads nothing either. A new embed, remote script, font or pixel needs the same treatment and a mention in `PrivacyPage.tsx`.
- `BlogPromo` stores nothing any more: it shows once per full page load.
- Address, IČO and the dispute body (ČOI) are in `src/components/ProviderDetails.tsx`, used by `/impressum`, `/privacy` and `/terms`.

### Own analytics (only with consent)
- **Don't compare the numbers from before and after the consent question goes live.** Until then every visit counts, afterwards only visitors who agree.
- `src/utils/analytics.ts` + `AnalyticsTracker` record page views, clicks (whatsapp/phone/email/form/tour…), enquiries, copied email or phone, time on page and read depth. Data goes to `POST /api/track` (`netlify/functions/track.mjs`) and the Blobs store `site-stats`. A visit is one browser tab with a random ID in `sessionStorage`; no IP address and no user agent is stored.
- **Statistics are never deleted** (owner, 2026-12-26). `site-stats` (events `e/<day>/…`, daily cache `vis/v2/<day>`), `ab-tours` and `ab-home` keep everything. Don't promise a deletion period on the privacy page unless code enforces it.
- `GET /api/visits?from&to` (`visits.mjs`, max 45 days, needs header `x-stats-key` = `STATS_KEY`) feeds the admin dashboard "Kliky a poptávky" (Czech UI).
- To stop counting your own visits: open any page once per browser with `?track=off`. That declines for 180 days; browsers switched off earlier (`zpt_notrack`) stay off. `?track=on` only asks the question again, because a link must not agree for the visitor.

### AdSense (off)
- Publisher `ca-pub-4497386236985187`. The verification meta tag is always present.
- Since 2026-12-26 ads are off in code: `ADSENSE_ENABLED = false` in `src/config/adsense.ts`, and the loader is gone from `app/layout.tsx`. The consent covers our own statistics, not Google's ads. The Netlify variable `ADSENSE_ENABLED` has no effect any more, and `docs/adsense.md` still describes it. Slot IDs are empty, so placeholders show.
- Turning ads on again needs a separate consent for Google, the loader, and a passage in `PrivacyPage.tsx`.

### Second brand: pragkenner.de
- `src/config/siteBrand.ts` reads `NEXT_PUBLIC_SITE_BRAND`. Root `netlify.toml` sets it to `pragkenner` for the branch `pragkenner.de`. `brand.ts` claims to be the "per-branch" file.
- In practice that branch is ~6 months behind and not maintained. Treat pragkenner as dormant unless told otherwise.

## 4. Admin CMS (`admin/` → admin.zuzapragtour.de)

- **Separate Netlify site** from the same repo: base `admin`, publish `dist`, own `admin/netlify.toml`, `noindex`, `X-Frame-Options: DENY`.
- Vite 8 + React 19 + TS. Single user, password only (`login` / `session` / `logout` functions, HMAC cookie via `netlify/lib/auth.mjs`). A login lasts 12 hours; without "Zůstat přihlášen (12 h)" it also ends when the browser closes. The e-mail field was removed on 2026-12-26: nothing checked it, and it put personal addresses into the code.
- **Saving an article = a commit** of `prague-tour-guide/content/journal/<slug>.json` via the GitHub Contents API (`netlify/lib/github.mjs`). The commit triggers a rebuild of the public site. In local `netlify dev` it writes the files on disk instead (`netlify/lib/store.mjs`).
- Features:
  - block editor (DE + per-article EN), MapBuilder (Leaflet), image picker and media library, tours list
  - "Aus Stichwörtern" AI draft (`generate-article.mjs`, Anthropic API, default model `claude-sonnet-4-6`, override with `ANTHROPIC_MODEL`)
  - reviews panel (Google Places)
  - stats dashboard (proxy to the public site's `/api/visits`). "Zájem o túry" is one screen since 2026-12-26 (`stats/ToursView.tsx`): the tours on the left, where their visitors came from and what they did on the right. "Kde na WhatsApp klikají" shows a small drawing of the page with the button marked (`stats/WaPlacePreview.tsx`); a screenshot saved as `admin/public/assets/wa-previews/<kind>-<area>-<m|d>.jpg` replaces the drawing in the detail.
  - "Pro agenta" (on Přehled and in the stats dashboard) exports the statistics for an AI agent. Since 2026-12-26 it opens a dialog (`stats/AgentExportModal.tsx`) with the period, four formats (`Souhrn JSON`, `Vše JSON`, `JSONL`, `Markdown brief`), an option to leave out suspected bots and a data-quality check. The export (`stats/agentExport.ts`, schema v2) is anonymous and explains what the numbers mean. Add site changes that affect the numbers to `zmenyNaWebu` there.
- Env (admin site): `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPO=mandev-1/zuzapragtour.de`, `GITHUB_BRANCH=zuzapragtour.de`, `STATS_KEY` (same value as on the public site), optional `ANTHROPIC_API_KEY`/`ANTHROPIC_MODEL`, `GOOGLE_PLACES_API_KEY`/`GOOGLE_PLACE_ID`.
- Local dev, two ways:
  - `cd admin && npm run dev` → http://localhost:5174. Since 2026-12-26 the login works there with `ADMIN_PASSWORD` from `admin/.env.local` (gitignored). **Visits, A/B results and reviews are made up** (`vite.mocks.mjs`), so never read real numbers from it. `USE_MOCKS=0` turns the made-up data off. Articles come from the built-in samples and can't be saved.
  - `cd admin && ADMIN_PASSWORD=test SESSION_SECRET=dev npx netlify dev` → http://localhost:8888, with the real functions.
- **UI: "Zuza Control Center"** (since 2026-10-21), built from the concept `zuza-control-center-v2.html` (repo root, the visual reference).
  - Czech chrome: dark grouped sidebar (Pracovní prostor · Správa webu · Systém), sticky topbar with ⌘K quick search (sections + articles), eyebrow + title intro; on phones a bottom tab bar + drawer. Shell: `admin/src/components/admin/AdminShell.tsx`; state: `AdminSuite.tsx`.
  - **URL routes** (since 2026-10-23, `admin/src/lib/route.ts`): `/` přehled, `/analytika[/zive|obsah|tlacitka|navstevy|zdroje|whatsapp|tury]`, `/poptavky`, `/clanky?stav=…&hledat=…`, `/clanky/<slug>` (editor, `?jazyk=en`), `/clanky/novy`, `/media`, `/prohlidky`, `/hodnoceni`, `/rezervace`, `/klienti`, `/nastaveni`; `?obdobi=7|90|365` on overview and analytics. Back/forward, refresh and ⌘-click into a new tab work; leaving the editor with unsaved changes asks first. Netlify rewrites **only these prefixes** to `index.html` (`admin/netlify.toml`); never add a catch-all `/*`, it breaks `netlify dev`. A new route needs a prefix there too.
  - **Přehled** (`Overview.tsx`) is the start page. All numbers are real: metric cards, chart, sources and activity come from the anonymous tracking via `stats/statsData.ts`, the "Vyžaduje pozornost" list also from the articles. Nothing is demo data, except under plain `npm run dev` (see Local dev).
  - "Analytika webu" and "Poptávky" embed the stats dashboard (`StatsDashboard` with `embedded`, its own sidebar hidden; sub-views synced with the shell via `view`/`onView`). "Poptávky" = its Formuláře view; enquiries themselves still arrive by e-mail / Netlify Forms.
  - Rezervace, Klienti and Nastavení are marked PLÁN and show `PlannedModule.tsx` (what exists today, what the module will do). No backend yet.
  - Theme: `admin/src/styles/tokens/admin-theme.css` overrides the site tokens. Palette since 2026-10-23 is **red, white and blue** (Czech flag): blue `#11457E` primary (buttons, charts, links; the `--burgundy` token now holds this blue), red `#D7141A` accents (logo, active-nav marker, dots, title period), navy `#0E2340` sidebar, white ground; Inter, larger radii. Semantic reds (errors, falling numbers) and greens stay. UI headings use `--font-title`; the article editor canvas keeps the site serifs on purpose (it previews the public page). The stats view got the same palette from the `THEME` step in `admin/scripts/convert-dc-template.py`. **Don't regenerate `DashboardView.tsx` with that script any more; edit the file directly.** It has been edited by hand, and a fresh output (tried in a temp folder on 2026-12-26) lacks "Zájem o túry", the WhatsApp previews, the corrected article-map caption and the ZuzaPragTour name. The "GENERATED" comment at the top of the file is out of date.
  - Panel internals (editor, media, reviews, tours, generator, dialogs) still have German labels; shell, overview, article list and login are Czech.
- UI rules: z-index ladder content 10 < sticky bars 50 < modal 60 < toast 90 (stats drawer/palette 100/120). No emoji.

## 5. Deploy and environment

- **Public site:** Netlify, repo-linked. Root `netlify.toml`: base `prague-tour-guide`, `npm run build`, publish `out`. Pushing to `zuzapragtour.de` deploys.
- Public site env: `STATS_KEY` (or legacy `AB_RESULTS_KEY`), `NEXT_PUBLIC_SITE_BRAND` (pragkenner branch only). `ADSENSE_ENABLED` has no effect since 2026-12-26.
- Netlify Forms: the `contact` and `booking` forms are declared hidden in `app/layout.tsx`. Submissions show up in the Netlify UI.
- Functions (`prague-tour-guide/netlify/functions/`): `track`, `visits`, `ab-results` (live), `ab-tours-event` and `ab-tours-results` (new, not deployed yet), `health` and `ingest` (**placeholder stubs**; `ingest` runs every 10 minutes via `[[scheduled]]` and does nothing).
- Edge functions: `inject-meta` (**live but stale**, see below) and `ab-tours` (new, not deployed yet).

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

## 7. Known issues (1–6 verified 2026-10-09, 7–9 found 2026-12-26)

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
5. `scripts/generate-sitemap.js` is unused (`app/sitemap.ts` replaced it). `blogData.ts` still contains a fake "API" stub (`blogApi`, `exportBlogPostToJSON`) that nothing uses. Since 2026-12-26 also unused: the embed helpers in `src/constants/tripAdvisor.ts` and `ADSENSE_ENABLED` in `next.config.mjs`.
6. **macOS `sips` sometimes writes AVIFs that Chrome draws as fully transparent** (found 2026-10-09). The file loads and has the right size, but no pixels show. It happened with `charles-bridge-statue-1280/-1920` (the homepage closing-section backdrop vanished) and `prague-castle-1077` (castle tour card). The `charles-bridge-morning-fog…` 1280/1920 AVIFs (homepage quote band) were re-encoded the same way as a precaution on 2026-12-26. Those three were re-encoded with ffmpeg (`libsvtav1`, `-crf 32`) and now render. Since 2026-12-26 `scripts/generate-responsive-images.cjs` encodes AVIF with ffmpeg (even dimensions only, Chrome rejects odd ones). A preview that loaded a broken file may keep showing it from cache.
7. ~~The privacy page promises a deletion after 90 days that no code does~~: **settled 2026-12-26**. The owner keeps the statistics, so the promise is gone from `PrivacyPage.tsx` (DE and EN). Still open: the page now says nothing about how long statistics are kept, and GDPR Art. 13(2)(a) asks for the period or the criteria behind it.
8. **`ENABLED = false` doesn't stop the tours A/B test.** Only the edge function reads it, but the browser draws the variant (`syncAbToursAttribute`), so visitors who agreed would still get `a` or `b` and be counted. The comments in `ab-tours.ts` and `abTours.ts` still call it the off switch. Likely fix: a switch in `src/config/abTours.ts` that `syncAbToursAttribute` checks.
9. **The admin doesn't know about the tours A/B test and the consent yet.** Nothing reads `/api/ab-tours-results`. "Pro agenta" still explains `varianta` a/b as the old mobile homepage test, while new visits carry a/b for Leporello and Bühne. Its `zmenyNaWebu` mentions neither the new test nor the consent question, so an AI agent would misread the numbers from the deploy on.

## 8. Open work and backlog

- **In progress (uncommitted as of 2026-12-26; everything up to `f2a5ab0` is pushed):**
  - public site: tours A/B test, consent question with `/impressum` and new legal texts, scroll pauses, homepage on large displays, article `prag-kostenlos-fahren-ab-65`,
  - admin: login, "Pro agenta" v2, "Zájem o túry", WhatsApp previews, local dev with made-up data.
  - Settle known issue 9 before anyone reads the test results.
- **Done 2026-10-09:** `design_handoff_karlsbruecke_prager_burg`, live as `/prag/karlsbruecke` after push (1:1 port, see §3). The handoff checklist also asks for links from the tours index and a homepage "keyword section". The homepage has no such section yet, and the tours-index link is not done.
- **Deferred:** Astro migration (0007). Email-to-blog `ingest` pipeline (stub only).
- **Backlog:** `TBD.md` (`/book` form dropdowns, photo, sticky WhatsApp, listings on Viator/GetYourGuide/Google Business Profile, keyword list) and `urls-links-2026-25-04.md` (SEO items; the noindex/robots part is done).
- Finish the 31 draft journal migrations, or delete the ones that won't ship.

## 9. Session log

Started 2026-12-26. Earlier work is in git and in the dated notes of §3 and §4.

### 2026-12-26 — SSoT caught up with the uncommitted work
- **Context:** of the uncommitted work, only the tours A/B test was written down here, and the consent question had since changed how it works.
- **Changes:** added Consent and privacy, Scroll pauses, `/impressum`, the change-notes rule and known issues 7–9. Corrected the A/B test, analytics, AdSense, maps, admin login, export and local dev, the places that state the TripAdvisor rating, and the article counts.
- **Outcome:** worked. Checked by reading the code; both apps pass `tsc --noEmit`. The consent question was not clicked through, and nothing was deployed.
- **Follow-ups:** known issues 7–9. The consent and legal work and the scroll pauses have no change note in `.garden-files/notes/` yet. `HomeMobile.tsx` was still being edited at 21:15 (upright Duo layout), so that change is not described here.

### 2026-12-26 — Statistics are kept, the 90-day promise is gone
- **Context:** the owner chose to keep the statistics instead of adding the deletion that the privacy page promised.
- **Changes:** removed the two sentences about the 90 days from the privacy page (DE and EN). Added the missing change note for the consent and legal work.
- **Outcome:** worked. German page checked in the preview (desktop and 390px), English text checked in the code.
- **Follow-ups:** the privacy page names no storage period for statistics (known issue 7). Known issues 8 and 9 are open. The scroll pauses still have no change note.

### 2026-12-26 — Homepage on large displays: Kino
- **Context:** the owner wanted the site fine-tuned for large displays and asked for three versions.
- **Changes:** three versions behind a Gui switch, then only Kino kept as plain CSS (`home-wide.css`). Plátno, Magazín and the switch are gone. New photo sizes up to 2560px. Change note `2026-12-26-velke-displeje.md`.
- **Outcome:** worked. Checked in the preview at 1440px (unchanged) and from 1600 to 3840×2160, with both tour versions; reduced motion at 2560px. `tsc --noEmit` passes. The English texts were not looked at in this layout, because the site has no visible language switch.
- **Follow-ups:** the other pages keep the narrow column on large displays. Larger originals of the portrait and the guest photos.

## 10. Decisions journal

Started 2026-12-26. Older decisions, including what was tried and dropped, stand next to the thing they are about in §3 and §4.

### Worked
- **The browser draws the A/B variant after consent, the edge function only repeats it for returning visitors** — no reload, and no swap on later visits.
  **Why:** nothing may be stored before consent, and only the browser knows whether the desktop layout is visible.
  **Applies to:** `src/config/abTours.ts`, `netlify/edge-functions/ab-tours.ts`.
  **Date:** 2026-12-26 (in code, not proven live).
- **Maps and videos load one at a time, on a click** — articles work without any request to another company.
  **Why:** the consent question covers our own statistics only, so each embed needs its own yes.
  **Applies to:** `journalMaps.ts`, `BlogPostPage.tsx`.
  **Date:** 2026-12-26 (in code, not proven live).

- **One CSS unit that follows the window (`--u`) plus a slower growing rem** — one set of rules covers 1600 to 3840px, without a breakpoint for each display.
  **Why:** headlines and photos have to keep their share of the screen, while reading text only has to stay comfortable, so they need two different speeds.
  **Applies to:** `src/styles/home-wide.css`.
  **Date:** 2026-12-26 (in code, not proven live).

### Did NOT work
- **A photo across the whole evening stage on large displays** — the photo is back at 36vw.
  **Why:** the list of tours covered the couple on the bench, and the upright photos were enlarged so much that only a detail was left. With a list narrower than 51rem the longest name, "Altstadt & Jüdisches Viertel", wrapped into the next row.
  **Applies to:** `.stage-*` in `src/styles/home-wide.css`.
  **Date:** 2026-12-26.
- **TripAdvisor's embed script** — replaced by a local card with a link.
  **Why:** it contacted TripAdvisor on every homepage load, before any consent. It also injected links without a name and broken lists, which had to be patched for screen readers after every load.
  **Applies to:** `TripAdvisorWidget.tsx`.
  **Date:** 2026-12-26.
- **Reading statistics without checking that the answer is JSON** — the admin showed 0 visits instead of an error.
  **Why:** without Netlify Functions, Vite answers unknown addresses with `index.html` and status 200. The failed parse became an empty result, so nothing looked wrong, and the article catalogue even counted as loaded.
  **Applies to:** `admin/src/components/admin/stats/statsData.ts` (`readJsonStrict`).
  **Date:** 2026-12-26.
- **Keeping `DashboardView.tsx` generated from the design file** — it is edited by hand now.
  **Why:** later changes went into the generated file and not into the converter, so a fresh run would delete them.
  **Applies to:** `admin/scripts/convert-dc-template.py`.
  **Date:** 2026-12-26.

## Doc trust map

| Doc | Trust |
|---|---|
| Code | highest |
| this file | full check 2026-10-09; parts with a newer date were checked then |
| `prague-tour-guide/AGENTS.md`, `admin/AGENTS.md` | accurate; the change-notes rule |
| `admin/README.md` | accurate, except that plain `npm run dev` now has a login and made-up statistics |
| `public/images/ZDROJE.md` | accurate, required to maintain |
| `docs/adsense.md` | **stale** since 2026-12-26 (ads are off in code, the loader is gone) |
| `.handoffs/0007…/README.md` | accurate analysis, plan deferred |
| `design_handoff_*/README.md`, `.handoffs/000x` | design specs; implemented unless noted in §8 |
| `CLAUDE.md` (root) | **stale** (describes CRA); the image-licence rule is still valid |
| other `prague-tour-guide/*.md`, `public/images/README.md` | **historical** (CRA era / old paths) |
