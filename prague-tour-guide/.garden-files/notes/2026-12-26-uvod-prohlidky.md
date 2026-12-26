---
type: feat
scope: web
commit: přehled prohlídek na mobilu s jednou velkou výzvou dole
---

### Stránka prohlídky začíná hezkou fotkou a čitelným názvem

- **Co je jinak:** Na mobilu je nahoře čistá fotka a pod ní na světlém podkladu velký název, délka, Zuzana s hodnocením z TripAdvisoru a tlačítko „Unverbindlich anfragen“ s ujištěním, že je to zdarma a kdy přijde odpověď. „Tour buchen“ v hlavičce tu na mobilu není, vedlo na poptávku bez vybrané prohlídky. Na počítači je text na fotce přes ztmavenou stranu, taky s tlačítkem. Fotka je stejná jako na kartě na úvodní stránce, Staré Město už neotevírá náhrobek. Přehled „Touren“ má stejné fotky, krátké názvy a tlačítka „Tour ansehen“, a nové fotky má i výběr dalších prohlídek dole na stránce. Na mobilu přehled končí jednou výzvou s velkými tlačítky na WhatsApp a poptávku místo dvou podobných pod sebou.
- **Proč:** Tenký název přes rozbitou fotku se nedal přečíst a poptat se šlo až po dlouhém posouvání.
- **Co tím získáš:** Host hned pozná, že je správně, a poptávku může poslat z první obrazovky.

<!-- tech -->
`src/screens/TourPage.tsx`, `src/components/Tours.tsx`, `src/components/site/GuideNote.tsx`; photos in `src/data/tourPhotos.ts`, shared with `home-mobile/parts.tsx`. The H1 keeps the full SEO title, split at the dash. The hero now uses the AVIF/WebP sizes instead of the original file.
