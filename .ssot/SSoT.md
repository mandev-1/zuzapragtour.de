# zuzapragtour.de — Single Source of Truth

How this repo actually works. Last full check against the code: **2026-10-09**. Newer parts carry their own date, the latest **2027-01-01**. If this file and any other doc disagree, trust the code first, then this file. Update this file when you change how something works.

> **Other docs are partly stale.** `CLAUDE.md` still describes the old CRA / React Router / Helmet setup and the old `new:blog` flow. The `prague-tour-guide/*.md` docs (`DEPLOYMENT.md`, `NODE_VERSION_FIX.md`, `GERMAN_LANGUAGE_STATUS.md`, `TRANSLATION_AND_BLOG_COMPLETE.md`, `EMAIL_TO_BLOG_PIPELINE.md`, `README.md`) are from the CRA era and are historical only. See [Doc trust map](#doc-trust-map).

---

## 1. The business

- **Zuza Prague Tours**: the one-person private tour business of **Ing. Zuzana Manová**, a state-certified Prague guide since 1986, accredited by the Jewish Museum for the Jewish Quarter.
- **Audience:** German-speaking travellers (DE/AT/CH), mostly 45–70 and affluent. **German is the primary language**; English is secondary and uses British spelling.
- **Tours are exclusively in German** (owner, 2026-10-14). Never claim tours in English or Czech: not in UI copy, not in the English UI, not in JSON-LD (`availableLanguage`/`knowsLanguage` are `de` / `de`+`cs`), not in `llms.txt` / `llms-full.txt`. The English UI exists for reading only.
- **Voice:** formal German (*Sie*), understated luxury, **no emoji ever**, Material Symbols icons only.
- **Conversion:** enquiries come mainly by **email**, sometimes via the `/book` form (Netlify Forms). **Nobody writes on WhatsApp** (owner, 2026-10-14; matches the click data: 0 WhatsApp clicks on mobile 2026-10-06…14), although the site still pushes it as the main CTA in places (sticky bars). `/book` and `/contact` (`Contact.tsx`) have no WhatsApp bubble any more (removed 2026-10-14); on mobile (<768px) they show a bottom bar Anrufen · WhatsApp · TripAdvisor (area `contact-bar`) that hides while a text field has focus. Tour detail pages have a similar mobile bar (Diese Tour anfragen · Anrufen, area `tour-bar`), shown after the hero and hidden while the booking card is on screen. Both bars show below 900px; their footer clearance lives in `src/index.css`. `BlogPromo` is hidden on `/tours*`, `/book`, `/contact` and `/bewertungen` (it pulled readers away from tours: 2 of 6 promo interactions on tour pages were clicks away, 2026-10-06…14). Phone also listed. Prices are "auf Anfrage" (on request). There is no online payment.
- **Reviews:** TripAdvisor is the main proof: **4,9 / 5 from 19 reviews** (confirmed by the owner 2026-10-12). When it changes, update every place (list checked 2026-12-26): `translations.ts` (7 keys), `Contact.tsx`, `contact/LetterEnquiry.tsx`, `Tours.tsx`, `TourPage.tsx`, `site/GuideNote.tsx`, `home-mobile/parts.tsx`, `KarlsbrueckePage.tsx`, the "Sterne Bewertung" stats in `Home.tsx` and `ZuzanaManovaPage.tsx`, and `seo.ts`, whose `getTourPageSchema` is currently unused. Also the Google Business Profile.
  - The three quotes on the homepage (`src/data/reviews.ts`) and the one on `/prag/karlsbruecke` are real since 2026-12-26: Christian E and Ado (TripAdvisor), Christian (TourHQ, its only review). The earlier ones (Thomas K., Monika H., Familie Schneider) were samples; don't bring them back. Quote word for word.
  - `/bewertungen` (since 2026-12-27) pairs quotes from `src/data/reviews.ts` with its answers by hand (a new quote has to be placed in `BewertungenPage.tsx`), each with a link to its platform, plus the ratings per platform (`PLATFORMS` there; update them with the list above). The homepage takes the first three, because its scroll scene is timed for three. Don't call reviews "verifiziert" or "geprüft": German law (UWG § 5b Abs. 3) requires saying whether and how they are checked, so the page says that the site doesn't check them itself. TripAdvisor answers scripts with 403, so new texts must come from the owner.
  - `/bewertungen` is a sales page (owner's choice of four, 2026-12-27): questions before an enquiry, each answered and backed by a guest, with Zuzana's portrait and the enquiry button always in view. Dropped: form beside the quotes, three short questions as steps, quote to tour photos.
  - **Deposit and cancellation** (owner, 2026-12-27): mostly by arrangement, usually no deposit; `/bewertungen` says so. The terms (free up to 7 days "in der Regel", unless agreed otherwise) fit that. The "48 Stunden" text `contact.faq.a2` in `translations.ts` is shown nowhere; don't use it.
  - Don't publish unsourced counts. "über 4.900 Gäste" and "514 Bewertungen" were removed. `TBD.md`'s "312 reviews" is wrong.
  - "4,9k Touren kuratiert" (stats on `/` and `/zuzana-manova`) is still unverified. `/bewerten` is the post-tour review funnel (QR code + follow-up email), focused on getting Google reviews. On mobile it opens with a short letter from Zuzana (`components/bewerten/ReviewLetter.tsx`, chosen from four versions), one filled Google button and TripAdvisor as a link, both on the first screen (Fold front too), with separate layouts for phone, Duo portrait and Duo landscape; the text asks for a review, not for five stars, and there is no star gate (Google policy). Desktop (`ReviewDesktop.tsx`): final text by the owner; red felt-pen heart by day, neon heart above the Castle from Prague sunset to sunrise or in dark mode (`config/daylight.ts`). Inspired by Václav Havel, whose signature with a heart is a trademark: own heart drawing only, no name. Google is the primary review profile.
- **Contact, domains and profile links** live in one place: `prague-tour-guide/src/brand.ts` (`BRAND`). Never hardcode them elsewhere.

## 2. Repo map

| Path | What it is | Status |
|---|---|---|
| `prague-tour-guide/` | **Public site**: Next.js 16 App Router, static export | live, main work area |
| `admin/` | **Admin CMS** (Vite + React SPA + Netlify Functions) | runs at `https://admin-zuzapragtour.netlify.app` (2026-12-27); `admin.zuzapragtour.de` has no DNS record, see §4 |
| `netlify.toml` (root) | Netlify config for the **public** site (base `prague-tour-guide`) | live |
| `.handoffs/0001…0007` | Archived design handoffs (implemented) + the Astro migration plan (0007, deferred) | reference |
| `design_handoff_*/` (root) | Newer design handoffs: `.dc.html` prototypes + README | reference; `design_handoff_karlsbruecke_prager_burg` is implemented as `/prag/karlsbruecke` (§3), the folder ending in ` 2` is an identical copy |
| `zuzana_funnel_handoff/` | AIDA funnel handoff (storyboard, docx, `developer-handoff.md`), added 2026-10-14 | reference; not compared with the site |
| `gui/Untitled canvas/` | Gui canvas from 2026-12-26: drafts of German ads for 2–6 January (feed, story, banner), ad texts, a finance plan in Czech | drafts, in git since `1d6ee2f`, with PNG exports next to the folder (about 23 MB). The ads name prices while the site says "auf Anfrage" (§1), so don't copy them over. `assets/brand.md` describes the look of the ads (black, gold, Cormorant); its last section names the site's tokens for website frames. Section "Iterace 2" (2026-12-27) holds four German ideas for people who organise a group: homepage heroes A2 (one day in four photos), B2 (the enquiry as a letter), C2 (one to three days) and the planner Flow 2. They use only facts from the site and no prices; nothing of it is built, the owner has not picked one yet |
| `admin/.garden-files/`, `prague-tour-guide/.garden-files/` | Change notes for Dependency Garden, in Czech | **required**, see below |
| `lang-graph/` | Python LangGraph SEO agent: Search Console → Claude brief → email (weekly). Model hardcoded in `report.py` (`claude-sonnet-4-6`) | **never set up** as of 2026-10-09: no `.env`, no service-account key, no cron or container |
| `image-compressor/` | Node script for compressing images before they go into `public/images` | tool |
| `zuzapragtour.de-Coverage-Drilldown-*` | Search Console coverage export (CSV) | data |
| `TBD.md` | Owner's backlog: `/book` conversion ideas, platforms (Viator/GYG/Google), SEO keywords | backlog |
| `urls-links-2026-25-04.md` | SEO action list from 2026-04-25 | backlog, partly done |
| `WEBSITE_QUESTIONS.md` | Original Q&A with Zuzana (bio facts, tours, payment) | source facts |
| `.ssot/SSoT.md` | this file, the only SSoT. The `/ssot` skill's default path `.claude/.SSoT.md` is not used here | |

**Change notes:** every change in `admin/` or `prague-tour-guide/` needs a note in that folder's `.garden-files/notes/`. The rules are in the `AGENTS.md` and `.garden-files/README.md` next to it. The note's header becomes the commit message, its text goes into the patch notes.

**Git:** remote `github.com/mandev-1/zuzapragtour.de`, which is **public** (checked 2026-12-27; earlier notes said private): never commit client names or data. The working and deploy branch is **`zuzapragtour.de`** (also the default branch). `pragkenner.de` is a second brand's branch, **last touched 2026-04-22 and far behind**. `main`, `redesign`, `1.1.0` and `copilot/*` are old.

## 3. Public site (`prague-tour-guide/`)

### Stack
- **Next.js 16 App Router with `output: 'export'`**: fully static HTML in `out/`, `images.unoptimized`, `trailingSlash: false`.
- React 18, TypeScript, Tailwind 3 (pinned to `^3.4.19`; a bulk bump to v4 broke every page with a 500, fixed 2026-12-26: v4 needs `@tailwindcss/postcss` and a config/CSS migration), Framer Motion. Fonts via `next/font/google` in `app/layout.tsx` (Italiana for the display/LCP text, Libre Caslon, Cormorant, Inter Tight, Hanken Grotesk, EB Garamond, Newsreader, plus legacy Noto Serif and Plus Jakarta). Only Italiana is preloaded.
- Design tokens: `src/styles/site-tokens.css` (CSS vars: ivory/paper, ink, burgundy `#6B1F2A`, blue `#11457E`…) and `tailwind.config.js`. Fonts are owned by `next/font`; don't redefine `--font-*`.
- Smooth scrolling: Lenis runs on every page, set up in `src/components/ScrollToTop.tsx` (2026-12-26), and follows reduced motion. Scroll effects read the native scroll position and don't need the Lenis instance.
- `app/*/page.tsx` are thin wrappers that set `metadata` / `generateMetadata` and render a `'use client'` screen from `src/screens/`.

### Routes
`/`, `/tours`, `/tours/[slug]` (EN + DE slug per tour), `/blog`, `/blog/[slug]` (EN slug + optional DE slug), `/sehenswuerdigkeiten-prag` (pillar page from `content/pages/`), `/prag/karlsbruecke` (landing page, see below), `/zuzana-manova`, `/contact`, `/book`, `/bewerten` (guests write a review), `/bewertungen` (guests' reviews), `/privacy`, `/terms`, `/impressum` (`noindex`, live since 2026-12-26).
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
- On 2026-12-28, `content/journal/` has 44 files. **13 are published, all German-only.** The 31 drafts are legacy posts migrated by `html-to-blocks.cjs` and still carry `de+en` + English text, because the converter zips both languages. Until a draft is published, the legacy version (with its English URL) keeps serving that post.
- The filename must equal the `slug` (`<slug>.json`): the admin reads and writes by that name.
- `redirectFrom` on an article must be mirrored as a 301 in root `netlify.toml` (example: the winter merge into `/blog/prag-im-winter`).

**B) Legacy posts (hand-authored)**: 37 entries in `src/utils/blogData.ts` (`rawBlogPosts`) with HTML in `src/utils/blogTranslations.ts` (`blog.postN.*`).
- `blogData.ts` merges `journalPosts` into `blogPosts`. Published JSON replaces five of the 37 legacy entries by slug. That leaves **45 articles** (13 CMS + 32 legacy) and **71 article URLs** (26 slug pairs) on 2026-12-28. Both sources use `BlogPostPage`. Only 11 articles use its v2 layout.
- **`/blog/top-21-instagrammable-places-in-prague`** (revised for 2027 on 2027-01-01): German only, and the English slug stays as the one canonical URL (owner; the slug has history). First publication stays 12 October 2025. It is a different article from `/blog/beste-fotospots-prag` (12 spots), don't merge or redirect them. It is still a legacy post; its draft JSON holds the old text, so don't publish that draft. Prices change on 1 March 2027, the article names both where they differ (Pulverturm, Klementinum). Passages in the first person need Zuzana's confirmation before the push.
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
- `<ResponsivePicture>` (`src/components/site/ResponsivePicture.tsx`) + `scripts/generate-responsive-images.cjs`: add an image to the script's `IMAGES` list to get AVIF/WebP `srcset`s. Photos that fill much of a large display also need a wide size there (up to 2560px, never above the original) and a `(min-width: 2000px)` entry in `sizes`.
- **Article photos are automatic (2027-01-01).** `npm run images` finds the cover and every `<img>` in the text of all articles and writes AVIF + WebP at 480/960/1600px to `sized/` (also part of `npm run build`, on a Mac only, so commit the results). `src/utils/articleImages.ts` puts them into the article HTML; an `<img src="/images/x.jpg">` in an article needs nothing else. A `web/x.webp` is encoded from its original `x.jpg` when both have the same shape. Files named from `thumbs/` and `hero/` are left as they are.
- Photos per German article, all loaded, average of 45: 2,095 KB before, 283 KB now on a 1920px display at 1x, about 660 KB at 2x and 640 KB on a phone at 3x. Heaviest: 7.5 MB before, 2.4 MB now (21 photo spots on a 3x phone). Calculated from file sizes, not measured on the live site.
- Originals stay in `public/images/`: they are the source for new sizes and the fallback. `sized/` is about 62 MB.
- **Own photo library, outside this public repo:** `~/Pictures/ZuzaPragTour fotky/`, 51 photos and a video from Zuzana and her guests, sorted into nine folders, with `web/` (WebP up to 1600px) and the overview `PREHLED.html`. Cleared for the website by the owner. Credit: "Privatarchiv Zuzana Manová und Gäste". Folder `09` must not go on the site. The first one in use is a crop of the orchard portrait (`zuzana-manova-einladung.webp`, January offer); a photo that gets used needs its row in `ZDROJE.md`.

### SEO
- Per-page metadata via the Next `metadata` / `generateMetadata` API. Article JSON-LD comes from `src/utils/seo.ts` (`getArticleSchema`, including FAQ and `about`).
- hreflang: bilingual posts link DE↔EN slugs; German-only posts carry `de` only.
- `www` → apex, and `zuzapragtours.de` (plural) → `zuzapragtour.de`, are 301 redirects (`netlify.toml`, `public/_redirects`).
- `/images/ZDROJE.md` and `/images/README.md` are forced to 404 in production.

### Homepage A/B test (ended 2026-12-26)
- Below 900px, A led to the enquiry form and B (`HomeMobileV2`) to WhatsApp, 50/50, comparable since 2026-10-15. The owner had it removed on 2026-12-26 (live since that day). **`HomeMobile` (A, form-led) stays**: it is the new luxurious mobile homepage the owner commissioned; B is only in git (last in `85e79ca`). The same day the owner asked for **one big WhatsApp button** in its first screen on phones (<600px, `WhatsAppButton`); the Duo keeps "Anfrage senden" + "Touren", and the sticky bar keeps phone + form.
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
- `/bewertungen` (2026-12-27): the owner wanted the portrait on the left and the reviews on the right, as on desktop. Landscape: the portrait with button and phone fills the left page and stays. Upright: a narrow portrait stays beside the text, the button sits at the bottom edge. Rules in `bewertungen.css`.
- The form sits above the summer light on every device (`.enquiry-form` in `site-premium.css`), so nothing drifts over the fields.
- To see 890×626 without the device, load the page in an iframe of that size; the preview can only change the width.
- After submit, `Contact.tsx` scrolls up with `behavior: 'instant'` on all viewports. Smooth did not work: the page height changes at that moment and cancels it.
- The homepage on Duo is `HomeMobile` (next section).

### Mobile homepage (2026-12-26)
- Goal set by the owner: mobile must feel "most luxurious", closer to how.studio, for well-off seniors and expats from DE/AT/CH. Desktop was fine for them as it was; displays from 2000px up (at first 1600px) got their own look later the same day (next section).
- Three directions were tried (light "Galerie", dark "Abend", letter "Dopis"). The owner picked **the dark full-screen hero from Abend with everything below it from Galerie**. The other parts were deleted.
- `src/components/home-mobile/HomeMobile.tsx` + `parts.tsx` show below 900px (phones and Duo). `Home.tsx` is desktop only now, its earlier Duo spreads were removed.
- `src/styles/home-mobile.css` restyles the shared header on this page (invisible over the hero, floating panel after it) and hides the site footer.
- Rules: Newsreader Light + Hanken Grotesk only, burgundy as the only accent, one coloured button on the first screen ("Programm planen" in the header is plain text; the owner prefers it to "Tour buchen", 2026-12-28; "Tour buchen" below 390px, where the full label cut off the brand name), text at least 16px, tap targets at least 48px, WhatsApp only as the hero button on phones.
- Hero photo: street lamp with the castle on phones and upright Duo, Old Town Square on the Duo in landscape. The Old Town tour card uses another photo of the square so the hero is not repeated.
- Tour cards: owner wants maximum click-through. Each card shows an outlined "Tour ansehen" button (the whole card is the link; outlined so the sticky bar keeps the only filled one), length on the photo, and on the Fold front display one whole card fits between header and bar.
- Tours from 600px (Duo, both ways; 2026-12-27, `TourPicker.tsx`, `.m-tours` in `home-mobile.css`): the owner wants one row to swipe, and it must be clear that you are choosing. The card on the left is the picked one (sharp, filled button), the others are smaller and pale; a tap on one picks it, a tap on the picked one opens the tour. Arrows and "3 von 6" at the top right. Card width follows the window height so a whole card fits. Phones keep one card below the other.
  - Did not work: the picked card in the middle. **Why:** the first tour then has an empty space on its left.
  - Did not work: the icon `arrow_back`. **Why:** the site's icon font holds only the icons in use, a missing one appears as a word and widens the page. Turn `arrow_forward` instead.
- Tour page hero (`TourPage.tsx`): the owner called thin text on a busy photo (a gravestone) horrible. Below 900px nothing is written on the photo; name, facts, Zuzana with the rating, the enquiry button and the reply time are under it, all on the Fold's first screen. No "Programm planen" in the mobile header on `/tours/…`: it opened the form without the tour. Photos in `src/data/tourPhotos.ts` are shared with the cards and the `/tours` overview (`Tours.tsx`), which uses the same short names, `GuideNote` and outlined buttons. Below 820px the overview ends with one contact block (WhatsApp, enquiry, phone); the footer's dark band is hidden there.
- The closing section ("Bereit, Prag zu entdecken?") repeats the desktop one on the owner's wish: same bridge photo, burgundy overlay, gold line and text, set in the mobile typefaces. Since 2026-12-26 it is a square on phones and 16:10 (at most 520px high) from 600px, no longer nearly a full screen, and it holds still for a moment (see Scroll pauses).
- Zuzana's section on upright Duo (`duo-tall:`, 2026-12-26): the headline runs across both columns, below it the portrait on the left and the text with "Mehr über Zuzana" on the right, both ending on the same line. Phones and landscape were not touched.
- `SantaHat` (`parts.tsx`) sits on the hero's "Touren" button (27px wide there, the owner found 52px far too big; on phones 52px on the WhatsApp button) from 1 December and comes off on Three Kings' Day (6 January), on the owner's wish. Dates in `src/plan/plan.ts`.
- Mobile menu (`src/components/MobileMenu.tsx`, all pages below 1024px): the owner called the old white list ugly. Now a full-screen evening photo (Castle steps, `blog-night-prague-min.jpg`) with very large page names at the bottom, "Programm planen" and the phone number. In landscape from 760px it is split like a book, photo left, menu right. The current page is in italics (an underline ran into the dots of "Über"). The close button says "Schließen" in words. No WhatsApp.
- `HomeHeroPicture` (desktop hero) loads nothing below 900px. `loading="lazy"` was tried against that and dropped: the first screen stayed dark for too long.

### Homepage on large displays (live since 2026-12-26)
- The owner looks at the site at 2560×1440 and 3840×2160 and wanted it fine-tuned there, "beautiful, modern". At 2560px everything sat in a 1240px column with about 740px empty on each side, and labels were 9–12px. From three versions (Plátno, Magazín, Kino) they picked **Kino: every section is a scene from edge to edge**. The other two were never committed.
- **From 2000px up, and only the homepage** with its header and footer. It started at 1600px until 2026-12-27, when the owner wanted **Full HD to keep the normal desktop look**. From 1600 to 1999px only the hero is adapted: headline on three lines, 15vw from the left edge, as in a 1540px window (two lines starting under the logo were tried and rejected by the owner), and the photo sits on its lower edge so that the square with its people is visible (owner's wish; the tips of the Týn towers are cut off for it). Below 1600px nothing changed, and the other pages still have the narrow column, except `/impressum` (two columns over the whole width) and `/privacy` (one narrow column on the left edge, owner's wish), both in `src/styles/legal-wide.css`.
- All rules are in `src/styles/home-wide.css`, plain CSS, so the look is there from the first paint. They are scoped by `.home-premium-root`, which only `Home.tsx` has. The classes `hw-*`, `kicker`, `ulink`, `site-btn`, `stat` and `shell` in the markup are hooks for this file. They look unused in the components, don't delete them.
- `--u` is 1.25px in a 2000px window and 2.4px in a 3840px one. It also follows the height, so a low wide window doesn't get huge letters. Headlines and photos use it. The rem grows more slowly (18 to 27px), so text, gaps and icons follow on their own. `--edge` is the one margin for header, sections and footer.
- **Sizes in px don't grow with the rem.** The review button in the footer therefore has its own rule in the file. Check every new shared part on `/` at 3840×2160. Without such a display, load the page in an iframe of that size, scaled down.
- Values that look arbitrary but aren't: the stage photo starts at 36vw (see §10), the quote is `max(116vh, 52vw)` high so that its text stays in the sky above the statues in very wide windows.
- The guest quotes come one after another like titles in a film (130vh of scroll). Windows lower than 580px and reduced motion keep three columns.
- **Photos that are too small for 4K:** the portrait is only 900px wide and gets drawn about 1600px wide, the guest photos are 1600px and the largest is drawn 1920px wide. Larger originals would help; ask the owner.

### Journal index `/blog` (redesigned 2026-12-27)
- The owner wanted it "mega modern" and useful for ranking on **"Prag Tourguide"**. H1 "Ihr Prag-Tourguide zum Lesen" ("Briefe aus Praha" is now the small line above it), a burgundy band with the three articles about choosing a guide (`GUIDE_SLUGS` in `Blog.tsx`) and a link to `/tours`, then nine cards and all other articles as rows.
- **Look:** full-width evening photo and the homepage's display type. The first version (photo and text half and half, heavy Newsreader headlines, title on the photo of the lead card) didn't win the owner over ("not sure if I love this").
- **No pager on purpose.** The browser built `?page=2` and `?page=3`, so the static HTML linked just the first page. The unfiltered German index now links to all 45 articles once each (one pinned feature, three guide pieces, nine cards and 32 rows).
- Layout from edge to edge at every width, sizes in rem, from 2000px the same scale as the homepage (`src/styles/journal-index.css`).
- Article photos get 480/960/1600px versions from `generate-responsive-images.cjs`. The first run for new photos is slow (AVIF), so run `npm run images` before committing.
- `scripts/generate-route-meta.cjs` fails ("Could not locate blogPosts array"); `route-meta.json` has to be edited by hand until it is repaired.

### Journal article page (redesigned 2027-01-01)
- One look for every article and `/sehenswuerdigkeiten-prag`: `BlogPostPage.tsx` + `src/styles/journal-article.css`. Opening on solid roof-tile red `#b82a1b`, the cover photo (3:2) overlaps its lower edge, white page, one left edge. Headline stays Inter Tight (owner prefers it to a serif).
- Owner's wish: a warm red, **no cream** on this page. The file maps `--j-blue` and `--j-burgundy` to the same red and turns the shared header, pop-up and mobile buttons white/red while an article is open. The site footer keeps its usual colours.
- **Side column** `.journal-side` from 1200px, sticky: "Individuelle Privattour" (→ `/book?tour=<full title>`, so the form preselects it) and contact. Tracked as `article-side`. `BlogPromo` is hidden there; `FloatingContact` hides itself while the column is on screen. Below 1200px only the closing CTA and the mobile bar remain.
- **The column is `src/components/blog/ArticleSide.tsx`.** When it is taller than the window, it sticks by its lower end, so the contact card can always be reached.
- **Christmas market offer (2027-01-01).** A note from Zuzana opens the column and joins both cards in one panel: a large photo of her looking at the reader, a greeting in the first person, a signature, the market photo, "Schreiben Sie mir". Picked by the owner from eight versions; a small round avatar did not feel like her own message. It runs by itself from 23 September (owner: the first day of autumn) to 5 January every year (`christmasMarket` in the calendar below), with its own sentence before the opening, in Advent and at the end. The homepage hero joins on 1 November only, because it speaks to guests who travel now. Below 1200px the same note (`InlineMarketNote` in `MarketNote.tsx`, tracked as `article-market`) stands inside the article, at a chapter start about a quarter into the text; checked in all 45 German articles at 390px. The market photo is AI-made (`prague-weihnachtsmarkt-januar-ai.jpg`, from the January ads). No prices, as in §1. The owner keeps the wording as it is (2027-01-01).
- The badge "open" in fact checks is grey, because red means "refuted". `heroLook.maxH` in the journal JSON no longer has any effect, `heroLook.pos` still does.
- Tried in Gui and dropped the same day: blue-grey split hero, serif on warm white, white with red details only, split hero with a red headline.

### Journal review (2026-12-28)

[Česky — rozbor blogu, snímky a pořadí oprav](SSoT.blog.md) covers the local preview and the German article catalogue. These are findings and proposals. No redesign has been approved.

- **Keep the personal advice.** The article about public transport at 65 answers a concrete question up front, works through a couple's journey and offers a walk at their pace. On the index at 820 × 1180, the photo and guide section take up 1,925 px together. The first news card starts at y = 2,250. Try a direct jump to the list before changing the visual style.
- **Correct the advice first.** The closing example in the April Visitor Pass article adds up to 1,930 CZK, below its own 3,300 CZK pass price. The May counterpoint contradicts the December article on discounted 72-hour tickets. Four December articles also quote tour prices and a JOURNAL benefit. Two advertise a free slot on 3 January without a year. Confirm the offer with Zuzana before treating it as a change to §1.
- **Carry the topic through to the enquiry.** Of 32 German article-body links with a `tour` parameter, 31 across 27 articles fail the exact title comparison in `Contact.tsx`. The form opens with no visible selection. In 21 articles the old offer box and the template's closing offer both appear.
- **Make topics predictable.** Only five of the 13 CMS posts match a named filter directly. `Blog.tsx` guesses the others and the legacy posts from text. “Kaffee” finds two articles under “Alle” and none under “Restaurants”. The archive still displays a house ad even with AdSense off.

### Desktop homepage tours section & A/B test (live since 2026-12-26)
- The owner asked for a complete upgrade of "Jede Tour beginnt mit Ihrer Neugier" (`#tours`, from 900px) and put the two scroll-driven versions into an A/B test (50/50): **`a` = Leporello**, **`b` = Bühne / Večerní scéna**. The other two (picture gallery, large cards) are only in commit `f2a5ab0`.
- **Every desktop visitor is in the test**, except those who switched the statistics off: they see `b` and are not counted. Expect a small sample: in December the whole site had about 4 visits a day.
- **The browser draws the variant** (`syncAbToursAttribute` in `src/config/abTours.ts`) when the homepage opens from 900px, and keeps it in `<html data-ab-tours>` until a reload. Nothing is stored, so a returning guest may see the other version. Before the draw CSS shows `b`; the section is below the first screen, so the swap is normally not seen.
- The edge function `ab-tours.ts` and its cookies were removed on 2026-12-26 together with the consent window.
- Preview links: `?ab=a|1|leporello` or `?ab=b|2|buehne|stage` shows a variant and is not counted, until the next reload.
- `HomeTours.tsx` keeps both panels during hydration to match the static export without flicker (CSS hides the inactive one and `loading="lazy"` skips its images), then unmounts the inactive panel after mount. Gui's local switch (`gui:variation:touren`, including `original`) still overrides locally.
- Events: `AbToursTracker.tsx` + `Contact.tsx` send anonymous counts (`visitor`, `view`, `tour_home`, `tour`, `form`, `email`, `call`, `whatsapp`, `enquiry`) to `POST /api/ab-tours-event` → Netlify Blobs store **`ab-tours`** (separate from the finished mobile test store `ab-home`). Read results via `GET /api/ab-tours-results` with header `x-ab-key: STATS_KEY` (the admin doesn't show this test yet, §7). Existing `site-stats` (`analytics.ts` → `track.mjs`) also tags visits with `v: a|b` from 2026-12-26 forward (keep that date boundary separate from the older mobile test). Disclosed in `PrivacyPage.tsx` (DE/EN).
- To stop the test: `ENABLED = false` in `src/config/abTours.ts` (everyone gets `b`). To clean up: ship the winner, remove the loser, `ab-tours*`, `abTours.ts`, `AbToursTracker.tsx` and the passage in `PrivacyPage.tsx`. `visitor` counts page loads since the window is gone, not browsers.
- `leporello`: a fold-out strip of photos unfolds as it comes into view, then the scroll opens one panel after another. `buehne` (redone 2026-12-27): on the left the six names on hairlines, each with the length of the tour. The open name turns into gold script, its line turns gold and an arrow replaces the length. On the photo a ticket with places, length, meeting point (`MEET` in `Buehne.tsx`, keep it in line with `tour.*.meetingPoint`) and the stub. List and ticket stand on one bottom line (`--foot`), `--col` is the width of the list. The whole photo is a link to the open tour (`.stage-view`, owner's wish), so a tour picked with the mouse stays open until the page scrolls. The owner turned down a ticket gliding over a list with places and lengths in every row (too big, and still not liked when smaller) and then bare names with a gliding gold line (not tuned enough).
- **The mouse on the photo has to feel like choosing (owner's wish, 2026-12-27).** `scrollStory.ts` sets `data-held="photo"` or `"ticket"` on `.stage-pin` and the mouse position (`--mx`, `--my`, `--nx`, `--ny`), `home-tours.css` does the rest: a light follows the mouse, the other names step back, the photo comes closer, the ticket rises and its stub starts to tear, further over the ticket and most of all under a click. It ends when the mouse leaves or the page scrolls. With reduced motion nothing moves, only the light, the names and the arrow on the stub change.
- Above the ticket `.stage-ask` ("Diese Tour anfragen", owner's wish, 2026-12-27) goes straight to `/book?tour=<full title>#contact-title` with the open tour picked. The form compares the full title, not the short name. It counts as `form` in the A/B test; the Leporello has no such button. `.stage-side` carries the mouse handlers, so the ticket stays raised over the button.
- `useScrollStory(count, { photoAside: true })` keeps the picked tour while the mouse heads for the photo (why: §10). The Leporello doesn't use it, there the way to the right leads to other tours.
- `scrollStory.ts` drives both. The section is sticky and 100vh + 5.7 × 36vh long (the 36vh step is never below 240px or above 400px). It reads the native scroll, which Lenis moves, so it needs no access to the Lenis instance. It writes `--pos`, `--o0…--o5` and `--in`; CSS does the rest. When the scroll stops between two tours the nearer one opens; the page itself is never snapped. Mouse and keyboard take over until the next scroll; the mouse only after 16px, so a shaky hand changes nothing.
- Windows lower than 560px and reduced motion get an ordinary section with mouse and keyboard only.
- An `overflow: hidden` or `auto` parent would break the sticky section; use `overflow: clip`.
- All use the short names and places of the mobile cards; the rest of the SEO title is `sr-only` in the H3. Keep `id="tours"`: links and statistics use it.
- Weak points of the original: SEO titles on three lines, small thin text, photos of 502–747 px, no visible button.
- `havel-tour.jpg` is only 747 px wide. The new versions use the CC0 photo of the National Museum at night, where the Havel tour starts. Mobile, `/tours` and the tour page still have the old one.
- `prague-castle-best.jpg` shows scaffolding on the cathedral, right of the tower. The stage crops it out where the window allows; in Full HD it stays visible at the right edge.
- Hover and scroll effects must not change widths or heights: Chrome counts it as layout shift (the first Leporello with `flex-grow` scored about 0.1 per hover). Use transforms and clips.

- **A new page must be opened through Lenis** (`toTop` in `ScrollToTop.tsx`). With `window.scrollTo` alone, a scroll that Lenis was still finishing carried on and the tour page opened near its end.

### Scroll pauses (live since 2026-12-26)
- Two homepage sections hold still for a moment while the visitor scrolls on: the desktop reviews (`src/components/HomeReviews.tsx`, `src/styles/home-reviews.css`; 300–400px of scroll, 130vh from 2000px width, windows from 580px height) and the mobile closing section (`home-mobile/MobileClosing.tsx`, rules in `home-mobile.css`; 480–630px of scroll, from 540px height). From 2000px the three quotes lie on top of each other, so `z-index` follows `--shown`: otherwise the invisible last card takes the clicks on the source link. Meanwhile soft light moves across, thin lines grow and a gleam crosses the stars or the button.
- They work like `scrollStory.ts`: the native scroll sets CSS variables (`--rv-*`, `--mc-*`), CSS does the rest with transforms and opacity. Reduced motion and lower windows get an ordinary section.
- The scroll distance is an `::after` block, not bottom padding: a sticky element only travels inside its parent's content box, so with padding it would let go too early.

### Calendar of the website (2027-01-01)
- **All dates live in `src/plan/plan.ts`.** The owner wanted one extensible planning backbone for the whole site. Entries have named phases `[first day, last day]`; a date repeats every year (`'11-01'`), happens once (`'2027-01-06'`) or moves with Advent or Easter (`'advent-1'`, `'easter-14'`). Never put a date check into a component: add an entry and call `usePlan('name')`, which returns the running phase or null.
- The browser decides, in Prague time, because the site is a static export. The static HTML is therefore always the everyday version: write that one so it is true all year.
- See any day with `?datum=2027-12-01` (stays for the tab, `?datum=heute` ends it). `npm run plan` prints what runs and what comes next, `npm run test:plan` checks the rules.
- The market opens on the Saturday before the first Sunday of Advent and closes on 6 January (2025/26 and 2026/27). Before the opening the site names no date. Check each autumn that the city kept to this.
- Entries now: `christmasMarket` (side column, homepage hero texts and market line), `winter`, `christmas` (Santa hat, tree), `winterHomepage` (one-off, can be deleted after 6 January 2027).
- The market line in the homepage hero is a solid red label (`#b82a1b`, white text, bold date). Zuzana wanted it red and more prominent (2027-01-01); red letters on the dark photo would be hard to read.
- Not in the calendar yet: the "Trending" list in `JournalFront.tsx` starts with the Christmas market article all year.

### Winter and summer mode (2026-12-26)
- Owner's wish: snowflakes and mulled wine over the winter, and the whole site switches to summer mode at the end of February. Winter = 1 December to the last day of February, summer = the rest of the year (the 1 December start was our choice, not the owner's). Dates live in `src/plan/plan.ts` and go by Prague time.
- `SeasonLayer` (canvas): a few snowflakes over the first screen of the homepage in winter, drifting golden light over the first screen of every page and in the mobile menu in summer. It scrolls away so nothing moves over long texts. Flakes are slightly blue, because white ones vanished or looked like rings on the cream pages.
- The first snow (dense, on every page and in the menu) was far too intense for the owner. From two calmer versions they picked "Pár vloček": about a quarter of the flakes, smaller, slower and fainter, on the homepage only. Snow behind the hero text with scroll parallax was the one not picked. Don't add snow to other pages or the menu.
- `SeasonNote` links mulled wine to `/blog/prag-im-winter` and lager to `/blog/waldstein-garten-prag`. The summer, spring and garden overview **CMS migrations** are drafts. Their legacy articles, including `/blog/prag-im-sommer`, are already in the index (checked 2026-12-28). The drinks set the mood and are not included in the tours.
- Photos do not change with the season, except on the evening stage of the desktop tours (owner's wish, 2026-12-27): castle, old town and private tour have snow photos from Pexels (`WINTER` in `Buehne.tsx`), the other three keep their evening photos. The old town shows the Christmas tree only until 5 January (`christmas` in the calendar), then the snowy bridge tower, cropped above the faces of passers-by. `SeasonLayer` draws its few flakes over the stage photo too, and `SnowCap` lies on the ticket. The Leporello has no winter look, so the two A/B variants differ in that as well.
- **Winter versions for everyone up to and including 6 January 2027** (owner's wish, 2026-12-28): phones get the winter hero (`abHero` = `b`), desktop the Bühne (`abTours` = `b`). Both A/B tests pause, nothing is counted, and they carry on by themselves on 7 January. The dates are in `src/plan/plan.ts` (`winterHomepage`). `?ab=` and `?abHero=` still work. Remove all of it afterwards.
- Look at the other season with `?saison=sommer` / `?saison=winter` (lasts for the tab), `?saison=auto` ends it.

### Consent and privacy
- **No consent window** (owner, 2026-12-26, not deployed until the next push). It covered the main buttons and was live for a short time only. Statistics now store nothing on the device, so nobody is asked. Legal basis on `/privacy`: legitimate interest. Common practice, not legal advice.
- Opt-out: a button on `/privacy` (`StatisticsSwitch` in `src/components/Statistics.tsx`), kept in `localStorage['zpt_notrack']`. An earlier "Ablehnen" is turned into this opt-out. `src/utils/statistics.ts` also clears the old cookies and can lose that part after June 2027.
- **Never store anything on the device for measuring** (cookie, `localStorage`, `sessionStorage`). That would need a consent question again.
- Never recorded: anything inside `data-no-track` and anything copied inside a form. An enquiry event names the tour only if it is one of ours.
- **There is no consent question, so nothing may load from another company before a click.** TripAdvisor is a local card with a link. Maps and YouTube videos in articles first show "Karte einmal laden" / "Video einmal laden" (`offerContent` in `src/utils/journalMaps.ts`). `BlogPostPage` turns every iframe `src` into `data-external-src`, so the static HTML loads nothing either. A new embed, remote script, font or pixel needs the same treatment and a mention in `PrivacyPage.tsx`.
- `BlogPromo` stores nothing any more: it shows once per full page load.
- Address, IČO and the dispute body (ČOI) are in `src/components/ProviderDetails.tsx`, used by `/impressum`, `/privacy` and `/terms`.

### Own analytics (without cookies)
- **Don't compare numbers across these dates.** Until 2026-12-26 about 22:25 (Prague): every visit, one per browser tab. Then until the consent window is off the live site: only visitors who agreed. After that: everyone who didn't opt out, one visit per page load, so a reload counts twice.
- `src/utils/analytics.ts` + `AnalyticsTracker` record page views, clicks (whatsapp/phone/email/form/tour…), enquiries, copied email or phone, time on page and read depth. Data goes to `POST /api/track` (`netlify/functions/track.mjs`) and the Blobs store `site-stats`. A visit is one page load with a random ID in memory (`InternalLinks` keeps article links from reloading); no IP address and no user agent is stored.
- **Statistics are never deleted** (owner, 2026-12-26). `site-stats` (events `e/<day>/…`, daily cache `vis/v2/<day>`), `ab-tours` and `ab-home` keep everything. Don't promise a deletion period on the privacy page unless code enforces it.
- `GET /api/visits?from&to` (`visits.mjs`, max 45 days, needs header `x-stats-key` = `STATS_KEY`) feeds the admin dashboard "Kliky a poptávky" (Czech UI).
- To stop counting your own visits: open any page once per browser with `?track=off`. Undo it with the button on `/privacy`; `?track=on` no longer exists, because a link must not undo an objection.

### AdSense (off)
- Publisher `ca-pub-4497386236985187`. The verification meta tag is always present.
- Since 2026-12-26 ads are off in code: `ADSENSE_ENABLED = false` in `src/config/adsense.ts`, and the loader is gone from `app/layout.tsx`. The site asks for no consent, which Google's ads would need. The Netlify variable `ADSENSE_ENABLED` has no effect any more, and `docs/adsense.md` still describes it. Slot IDs are empty, so placeholders show.
- Turning ads on again needs a separate consent for Google, the loader, and a passage in `PrivacyPage.tsx`.

### Second brand: pragkenner.de
- `src/config/siteBrand.ts` reads `NEXT_PUBLIC_SITE_BRAND`. Root `netlify.toml` sets it to `pragkenner` for the branch `pragkenner.de`. `brand.ts` claims to be the "per-branch" file.
- In practice that branch is ~6 months behind and not maintained. Treat pragkenner as dormant unless told otherwise.

## 4. Admin CMS (`admin/` → admin.zuzapragtour.de)

- **Separate Netlify site** from the same repo: base `admin`, publish `dist`, own `admin/netlify.toml`, `noindex`, `X-Frame-Options: DENY`.
- **The admin runs at `https://admin-zuzapragtour.netlify.app`** (from the owner; checked from outside 2026-12-27: version with the accounts, sign-in configured, functions answer 401 without a session). Sign-in has no limit on attempts yet.
- **`admin.zuzapragtour.de` can't be opened: it has no DNS record** (NXDOMAIN at the domain's own name servers, checked 2026-12-26, still no address 2026-12-27; the main domain is fine). Git also has no commit made by the admin (they would start with `journal: create` or `journal: update`), so every article change so far was committed by hand. Setup steps: `admin/README.md`.
- Vite 8 + React 19 + TS. Single user, password only (`login` / `session` / `logout` functions, HMAC cookie via `netlify/lib/auth.mjs`). A login lasts 12 hours; without "Zůstat přihlášen (12 h)" it also ends when the browser closes. The e-mail field was removed on 2026-12-26: nothing checked it, and it put personal addresses into the code.
- **Saving an article = a commit** of `prague-tour-guide/content/journal/<slug>.json` via the GitHub Contents API (`netlify/lib/github.mjs`). The commit triggers a rebuild of the public site. In local `netlify dev` it writes the files on disk instead (`netlify/lib/store.mjs`).
- Features:
  - block editor (DE + per-article EN), MapBuilder (Leaflet), image picker and media library, tours list
  - "Aus Stichwörtern" AI draft (`generate-article.mjs`, Anthropic API, default model `claude-sonnet-4-6`, override with `ANTHROPIC_MODEL`)
  - reviews panel (Google Places)
  - stats dashboard (proxy to the public site's `/api/visits`). "Zájem o túry" is one screen since 2026-12-26 (`stats/ToursView.tsx`): the tours on the left, where their visitors came from and what they did on the right. "Kde na WhatsApp klikají" shows a small drawing of the page with the button marked (`stats/WaPlacePreview.tsx`); a screenshot saved as `admin/public/assets/wa-previews/<kind>-<area>-<m|d>.jpg` replaces the drawing in the detail.
  - "Pro agenta" (on Přehled and in the stats dashboard) exports the statistics for an AI agent. Since 2026-12-26 it opens a dialog (`stats/AgentExportModal.tsx`) with the period, four formats (`Souhrn JSON`, `Vše JSON`, `JSONL`, `Markdown brief`), an option to leave out suspected bots and a data-quality check. The export (`stats/agentExport.ts`, schema v2) is anonymous and explains what the numbers mean. Add site changes that affect the numbers to `zmenyNaWebu` there.
- Env (admin site): `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPO=mandev-1/zuzapragtour.de`, `GITHUB_BRANCH=zuzapragtour.de`, `STATS_KEY` (same value as on the public site), `FORMS_API_TOKEN` (Netlify personal access token, for the enquiries in Klienti), optional `ANTHROPIC_API_KEY`/`ANTHROPIC_MODEL`, `GOOGLE_PLACES_API_KEY`/`GOOGLE_PLACE_ID`.
- Local dev, two ways:
  - `cd admin && npm run dev` → http://localhost:5174. Since 2026-12-26 the login works there with `ADMIN_PASSWORD` from `admin/.env.local` (gitignored). **Visits, A/B results and reviews are made up** (`vite.mocks.mjs`), so never read real numbers from it. `USE_MOCKS=0` turns the made-up data off. Articles come from the built-in samples and can't be saved.
  - `cd admin && ADMIN_PASSWORD=test SESSION_SECRET=dev npx netlify dev` → http://localhost:8888, with the real functions.
- **UI: "Zuza Control Center"** (since 2026-10-21), built from the concept `zuza-control-center-v2.html` (repo root, the visual reference).
  - Czech chrome: dark grouped sidebar (Pracovní prostor · Správa webu · Systém), sticky topbar with ⌘K quick search (sections + articles), eyebrow + title intro; on phones a bottom tab bar + drawer. Shell: `admin/src/components/admin/AdminShell.tsx`; state: `AdminSuite.tsx`.
  - **URL routes** (since 2026-10-23, `admin/src/lib/route.ts`): `/` přehled, `/analytika[/zive|obsah|tlacitka|navstevy|zdroje|whatsapp|tury]`, `/poptavky`, `/clanky?stav=…&hledat=…`, `/clanky/<slug>` (editor, `?jazyk=en`), `/clanky/novy`, `/media`, `/prohlidky`, `/hodnoceni`, `/rezervace`, `/klienti`, `/nastaveni`; `?obdobi=7|90|365` on overview and analytics. Back/forward, refresh and ⌘-click into a new tab work; leaving the editor with unsaved changes asks first. Netlify rewrites **only these prefixes** to `index.html` (`admin/netlify.toml`); never add a catch-all `/*`, it breaks `netlify dev`. A new route needs a prefix there too.
  - **Přehled** (`Overview.tsx`) is the start page. All numbers are real: metric cards, chart, sources and activity come from the anonymous tracking via `stats/statsData.ts`, the "Vyžaduje pozornost" list also from the articles. Nothing is demo data, except under plain `npm run dev` (see Local dev).
  - "Analytika webu" and "Poptávky" embed the stats dashboard (`StatsDashboard` with `embedded`, its own sidebar hidden; sub-views synced with the shell via `view`/`onView`). "Poptávky" = its Formuláře view; enquiries themselves still arrive by e-mail / Netlify Forms.
  - **Klienti** (since 2026-12-27, `LeadsPanel.tsx`, `src/lib/leads.ts`) is the record of enquiries, one address each (`/klienti/<id>`). Data: Netlify Blobs store `leads` of the admin site, never git. All rules are in `netlify/lib/leads.mjs`, tested by `npm test`: unknown values stay null, every edit carries the record's version (409 when someone was faster), the timeline is append-only, `source` + `externalId` make imports idempotent, and `audit/` keeps who changed which fields, without values. The original message can't be edited.
  - **Accounts:** the admin (Martin and Zuzana share `ADMIN_PASSWORD`) and `karla-agent` with the role `lead_agent` (`netlify/lib/accounts.mjs`, store `accounts`), managed in Nastavení (`AccountPanel.tsx`). Karla sees only Klienti; the server refuses her deleting, exporting, hiding submissions, confirming or completing, and prices. The account is read on every request, so switching it off works at once. `verify()` in `auth.mjs` accepts the admin only; use `getSession()` for endpoints open to Karla.
  - **Whose turn, forgotten, collisions** (`netlify/lib/followup.mjs`, shared by server and UI): `waitingOn` wins over the status and a status change resets it. An enquiry needs attention when its follow-up date is due, its confirmed tour is past, or nothing happened for 2 days (our turn) or 7 days (client's turn). The menu badge counts these. A tour without a length counts as 4 hours, and its collisions are shown only as possible.
  - **Layout (owner, 2026-12-27):** within three seconds you see who writes, what they want, when they come and what to do next. Next step on top, plain text until Upravit, original message collapsed, 300 px list, sizes 16/17-18/14/13. The calendar `/klienti/kalendar` shows confirmed enquiries only; Rezervace is separate and lives in localStorage.
  - **Quotes** (`src/lib/quote.ts`): guide fee, tickets by adults/minors and extras give a sum and a German e-mail draft. Nothing is ever sent by itself. Money, guide, length and confirmed time are admin only.
  - **API for Karla:** `/api/v1` (`netlify/lib/api.mjs`, GET shows help), bearer token created in Nastavení, shown once, stored as a hash, valid 365 days, revoked when the account is switched off. It goes through `handleLeads`, so it has the same limits, version check and audit as the browser. Not yet tried on real Netlify.
  - Form submissions are read from Netlify Forms when Klienti opens (`functions/enquiries.mjs`, needs `FORMS_API_TOKEN`) and added with a click. **Not built yet:** automatic import by webhook, automatic deletion after a retention period, e-mail alerts (forgotten enquiries show only in the admin). E-mails and WhatsApp are pasted by hand. Under `npm run dev` data goes to files in the gitignored `admin/.netlify/` and submissions are samples.
  - Rezervace (`BookingsPanel.tsx`) still saves only to the browser's `localStorage`.
  - Theme: `admin/src/styles/tokens/admin-theme.css` overrides the site tokens. Palette since 2026-10-23 is **red, white and blue** (Czech flag): blue `#11457E` primary (buttons, charts, links; the `--burgundy` token now holds this blue), red `#D7141A` accents (logo, active-nav marker, dots, title period), navy `#0E2340` sidebar, white ground; Inter, larger radii. Semantic reds (errors, falling numbers) and greens stay. UI headings use `--font-title`; the article editor canvas keeps the site serifs on purpose (it previews the public page). The stats view got the same palette from the `THEME` step in `admin/scripts/convert-dc-template.py`. **Don't regenerate `DashboardView.tsx` with that script any more; edit the file directly.** It has been edited by hand, and a fresh output (tried in a temp folder on 2026-12-26) lacks "Zájem o túry", the WhatsApp previews, the corrected article-map caption and the ZuzaPragTour name. The "GENERATED" comment at the top of the file is out of date.
  - Panel internals (editor, media, reviews, tours, generator, dialogs) still have German labels; shell, overview, article list and login are Czech.
- UI rules: z-index ladder content 10 < sticky bars 50 < modal 60 < toast 90 (stats drawer/palette 100/120). No emoji.

## 5. Deploy and environment

- **Public site:** Netlify, repo-linked. Root `netlify.toml`: base `prague-tour-guide`, `npm run build`, publish `out`. Pushing to `zuzapragtour.de` deploys.
- Public site env: `STATS_KEY` (or legacy `AB_RESULTS_KEY`), `NEXT_PUBLIC_SITE_BRAND` (pragkenner branch only). `ADSENSE_ENABLED` has no effect since 2026-12-26.
- Netlify Forms: the `contact` and `booking` forms are declared hidden in `app/layout.tsx`. Submissions show up in the Netlify UI.
- Functions (`prague-tour-guide/netlify/functions/`): `track`, `visits`, `ab-results`, `ab-tours-event` and `ab-tours-results` (live), `health` and `ingest` (**placeholder stubs**; `ingest` runs every 10 minutes via `[[scheduled]]` and does nothing).
- Edge functions: `inject-meta` (**live but stale**, see §7).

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

## 7. Known issues (1–6 verified 2026-10-09, 1 again on 2026-12-26; 7–11 found 2026-12-26)

1. **`inject-meta` edge function overwrites current titles with stale ones.**
   - It runs on every HTML page and rewrites `<title>`, description, OG and canonical from `netlify/edge-functions/route-meta.json`.
   - That file was last generated on 2026-04-16 (git) by `scripts/generate-route-meta.cjs`, which is **no longer part of the build**. On 2026-12-26 a few texts and the share image were changed in it by hand. It covers eight main pages, all tour pages and 49 article slugs.
   - Live example: `/` serves "Zuzana Manová | Deutschsprachige Prag-Expertin…" instead of the title in `app/page.tsx`.
   - Live example: `/blog/waldstein-garten-prag`, the only published journal article with an old entry, serves "Waldsteingarten Prag: Tropfsteinwand, gestohlene Skulpturen und der tschechische Senat".
   - Nothing looks wrong in a browser, because the right title appears once the page has loaded. Link previews and crawlers read the HTML and get the old one.
   - Fixed for one article on 2027-01-01: the entry of `top-21-instagrammable-places-in-prague` was deleted from `route-meta.json`. Without an entry the function only sets the canonical and the page keeps its own title. The same works for any other slug.
   - Likely fix: remove the edge function (Next now emits correct metadata) or regenerate the JSON from current data. The worst effect is issue 11.
   - Link previews (WhatsApp etc.) are affected too: change `og*` text or images in **both** the page metadata and `route-meta.json`. The shared card is `BRAND.shareImage` (`public/images/share-zuzana-prag.jpg`, 1200×630), a headless Chrome screenshot of `design/share-card/share-card.html`.
2. ~~Placeholder OG tags in `app/layout.tsx`~~: **fixed 2026-10-09**, live. The `your-site.com` placeholders are removed; every page now has a single set of OG tags from its own metadata.
3. **All article text ships as JS** (~614 KB chunk), and English is not in the static HTML. This is the motivation for the deferred Astro migration (`.handoffs/0007----astro-migration/`, ~4–6 dev days).
4. `ping-sitemaps.js`: Google's sitemap ping endpoint was retired in 2023, so that part is a no-op. IndexNow still works.
5. `scripts/generate-sitemap.js` is unused (`app/sitemap.ts` replaced it). `blogData.ts` still contains a fake "API" stub (`blogApi`, `exportBlogPostToJSON`) that nothing uses. Since 2026-12-26 also unused: the embed helpers in `src/constants/tripAdvisor.ts` and `ADSENSE_ENABLED` in `next.config.mjs`.
6. **macOS `sips` sometimes writes AVIFs that Chrome draws as fully transparent** (found 2026-10-09). The file loads and has the right size, but no pixels show. It happened with `charles-bridge-statue-1280/-1920` (the homepage closing-section backdrop vanished) and `prague-castle-1077` (castle tour card). The `charles-bridge-morning-fog…` 1280/1920 AVIFs (homepage quote band) were re-encoded the same way as a precaution on 2026-12-26. Those three were re-encoded with ffmpeg (`libsvtav1`, `-crf 32`) and now render. Since 2026-12-26 `scripts/generate-responsive-images.cjs` encodes AVIF with ffmpeg (even dimensions only, Chrome rejects odd ones). A preview that loaded a broken file may keep showing it from cache.
7. ~~The privacy page promises a deletion after 90 days that no code does~~: **settled 2026-12-26**. The owner keeps the statistics, so the promise is gone from `PrivacyPage.tsx` (DE and EN). Since the consent window went, the page says the statistics are kept without a fixed time limit.
8. ~~`ENABLED = false` doesn't stop the tours A/B test~~: **fixed in the repo 2026-12-26**, the switch is now in `src/config/abTours.ts`.
9. **The admin doesn't show the tours A/B test.** Nothing reads `/api/ab-tours-results`. "Pro agenta" explains the test and the changes in measuring since 2026-12-26.
10. ~~The consent question covers the main buttons~~: **fixed in the repo 2026-12-26**, the window is gone.
11. ~~Texts that promise tours in English or Czech~~: **fixed in the repo 2026-12-26**, live after the next push. It was in five tour entries of the stale `route-meta.json`, in the legacy articles about choosing a guide and about one day in Prague (DE and EN), and in `scripts/generate-route-meta.cjs`, which would have brought it back.

## 8. Open work and backlog

- **Shipped 2026-12-26** in commit `1d6ee2f` (pushed 22:24, online by 22:26):
  - public site: tours A/B test, consent question with `/impressum` and new legal texts, scroll pauses, homepage on large displays, article `prag-kostenlos-fahren-ab-65`,
  - admin (whether it is deployed anywhere is unknown, see §4): login, "Pro agenta" v2, "Zájem o túry", WhatsApp previews, local dev with made-up data.
- **Next:**
  - Push the fixes for known issues 8, 10 and 11; the consent window and the wrong claims are still online.
  - Known issue 9 before anyone reads the test results.
  - Change notes before the next release: there is no note for the scroll pauses or for Zuzana's section on upright Duo.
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

### 2026-12-26 — The evening's work is live, checked on the real site
- **Context:** `1d6ee2f` was online by 22:26, while this file still said "uncommitted" and "not deployed yet".
- **Changes:** only this file. Deploy states, Zuzana's section on upright Duo, the missing DNS record of the admin, a corrected date and a current example for known issue 1, new known issues 10 and 11.
- **Outcome:** worked. Seen on zuzapragtour.de at 2560×1440: hero, consent question, both tour versions (Bühne without consent, Leporello with `?ab=a`). Checked by request: edge function, both new functions, the new article, `/impressum`, no embeds loading by themselves. Not checked: anything after "Zustimmen" (it would count in the real statistics), the scroll pauses in motion, a click on a map.
- **Follow-ups:** known issues 8–11, the change notes listed in §8.

### 2026-12-26 — German only, and no consent window
- **Context:** the owner wanted every claim of tours in English gone, and the consent window too. They chose to keep measuring, without cookies.
- **Changes:** language claims (issue 11), window and edge function removed, visit ID and A/B variant only in memory, opt-out and new text on `/privacy`, explanations in "Pro agenta".
- **Outcome:** checked in the preview: homepage without the window, preview link, opt-out, earlier refusal kept. Both functions accept events without a cookie in a local test. Not deployed.
- **Follow-ups:** push.

### 2026-12-27 — Evening stage: list tuned, photo and ticket answer the mouse
- **Context:** the owner found the left column not tuned and wanted a better feeling of choosing when the mouse goes over the photo and the ticket.
- **Changes:** names on lines with lengths, gold script for the open one, list and ticket on one line, `data-held`, `photoAside`. The five ornate looks and the Gui set `buehne` are gone.
- **Outcome:** worked. Checked in the preview from 1000 to 3840px and in headless Chrome at 3840×2160 and 1366×620, with reduced motion, with mouse paths from the list to the ticket, and at 60 frames per second (Apple M5). `tsc --noEmit` passes. No production build, not deployed.
- **Later that day:** winter look of the stage (see Winter and summer mode). Unsplash, Pixabay and Pexels pages answer scripts with 403; the image files of Pexels load.
- **Follow-ups:** `prague-hero.jpg` (evening, no scaffolding) could replace the castle photo on the stage from March on; the owner hasn't decided.

### 2026-12-28 — Journal review
- The owner wanted an assessment before deciding what to change. [The review](SSoT.blog.md) follows readers from the index to an enquiry and checks the advice across articles.
- Checked the catalogue and local Gui preview at 820 px, with additional captures at 390 and 1440 px. Documentation only. No form submission, production check or deployment.
- First follow-ups are the conflicting prices and fares, the static availability claims and the tour selection in the form. Traffic and enquiry impact remain unmeasured.

### 2027-01-01 — 21 photo spots revised for 2027
- All 21 places now give a standpoint, a time of day and a practical tip; hours and prices checked on the operators' pages that day. Sunset directions towards the Castle are calculated, not observed.
- Found on the way, not fixed: `klementinum.com` (linked in several legacy articles) now shows broker advertising. `/blog/waldstein-garten-prag` says 10 to 18, prague.eu says 7 to 19 on weekdays and 9 to 19 at weekends. `pragkenner.de` serves the same article with its own canonical and needs a 301 in its own deploy if the domain is moved.

### 2027-01-01 — Article page, photo library, lighter photos, January offer
- **Context:** the owner wanted a warmer article page, their new photos sorted, a much faster site and an advert for the January tour beside the articles.
- **Changes:** red opening and side column; photo library outside the repo; the image script covers all article photos; Christmas market offer with Zuzana's note; the calendar in `src/plan/`.
- **Outcome:** done. Nothing is committed yet, no production build was run. The homepage hero spoke of Christmas markets and Advent all year; now only in season.
- **Follow-ups:** every article page also downloads the text of all articles (`postText.ts`, about 250 KB compressed), now often more than its photos on a desktop.

## 10. Decisions journal

Started 2026-12-26. Older decisions, including what was tried and dropped, stand next to the thing they are about in §3 and §4.

### Worked
- ~~The browser draws the A/B variant after consent, the edge function only repeats it for returning visitors~~ — reversed the same day: without the consent window there is no cookie to repeat, the browser draws on every page load.
  **Why:** nothing may be stored before consent, and only the browser knows whether the desktop layout is visible.
  **Applies to:** `src/config/abTours.ts`, `netlify/edge-functions/ab-tours.ts`.
  **Date:** 2026-12-26 (live; the edge function was checked there, the draw after "Zustimmen" was not).
- **Maps and videos load one at a time, on a click** — articles work without any request to another company.
  **Why:** the consent question covers our own statistics only, so each embed needs its own yes.
  **Applies to:** `journalMaps.ts`, `BlogPostPage.tsx`.
  **Date:** 2026-12-26 (live; the map on `/sehenswuerdigkeiten-prag` is held back in the HTML, the click was not checked).

- **One CSS unit that follows the window (`--u`) plus a slower growing rem** — one set of rules covers 2000 to 3840px, without a breakpoint for each display.
  **Why:** headlines and photos have to keep their share of the screen, while reading text only has to stay comfortable, so they need two different speeds.
  **Applies to:** `src/styles/home-wide.css`.
  **Date:** 2026-12-26 (live, seen there at 2560×1440).

- **Article photos get their sizes from a scan of the article text, not from a hand-kept list** — photos per article fell from 2.1 MB to 0.3 MB on average on a desktop display.
  **Why:** the sized covers already existed, but the article page used a plain `<img>` and sent the original; photos in the text had no sizes because nobody added them to the list.
  **Applies to:** `scripts/generate-responsive-images.cjs`, `src/utils/articleImages.ts`, `BlogPostPage.tsx`.
  **Date:** 2027-01-01.
- **The image script writes to a temporary name and renames** — an interrupted run no longer leaves an empty file that counts as finished. Three files at a time: 242 new files in under two minutes.
  **Why:** the script skips every file that exists, even a broken one.
  **Applies to:** `scripts/generate-responsive-images.cjs`.
  **Date:** 2027-01-01.

- **One calendar with named phases instead of date checks in components** — the offer ends and returns without anybody editing it.
  **Why:** dates were spread over several files and one was fixed to 2027, so nothing would have come back for the next Christmas.
  **Applies to:** `src/plan/`, everything seasonal.
  **Date:** 2027-01-01.

### Did NOT work
- **Passing a tour title as the selection key** leaves the Castle option unchecked after “Burgtour buchen”. The article sends “Prager Burg Tour” and the form compares it with the full translated product title. The hidden field still carries the old text. Verified on 2026-12-28 in `BlogPostPage` → `BookPage` → `Contact`. A stable tour ID and a separate topic are proposed.
- **AVIF from SVT-AV1 without still-picture mode** — `npm run images` hung forever on two of the four winter photos.
  **Why:** ffmpeg passes a single frame, but the encoder (4.1) waits as for a video and spins on some pictures at some sizes. `-svtav1-params avif=1` worked every time; one thread (`lp=1`) did not help. After a killed run delete the empty file in `sized/`, otherwise it counts as finished.
  **Applies to:** `scripts/generate-responsive-images.cjs`.
  **Date:** 2026-12-27.
- **Five ornate looks of the evening stage** (lamp with a cone of light, astronomical clock, velvet curtain, Art Nouveau window, postcards) — shown and dropped on the same day, never committed.
  **Why:** they decorated the section, while the owner's trouble was the untuned list and that nothing answered the mouse on the photo and the ticket.
  **Applies to:** `Buehne.tsx`, `home-tours.css`.
  **Date:** 2026-12-27.
- **Opening a tour after 90 ms over its row, whichever way the mouse goes** — the picked tour changed to its neighbour on the way to the ticket.
  **Why:** the straight way from a name to the ticket runs through the next row for longer than that. The hover of the Gui preview jumps straight to its target, so only a simulated mouse path in headless Chrome showed it.
  **Applies to:** `aim` in `scrollStory.ts`.
  **Date:** 2026-12-27.
- **Asking for consent in a window** — removed the same day it went live.
  **Why:** it lay over the text and the main buttons of the first screen until answered, on large displays and phones alike.
  **Applies to:** the former `PrivacyControls.tsx`; now `Statistics.tsx`.
  **Date:** 2026-12-26.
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
