---
type: feat
scope: web
commit: čitelný úvod stránky prohlídky s tlačítkem na poptávku
---

### Stránka prohlídky začíná hezkou fotkou a čitelným názvem

- **Co je jinak:** Na mobilu je nahoře čistá fotka a pod ní na světlém podkladu velký název, délka a tlačítko „Unverbindlich anfragen“. Na počítači je text na fotce přes ztmavenou stranu, taky s tlačítkem. Fotka je stejná jako na kartě na úvodní stránce, Staré Město už neotevírá náhrobek.
- **Proč:** Tenký název přes rozbitou fotku se nedal přečíst a poptat se šlo až po dlouhém posouvání.
- **Co tím získáš:** Host hned pozná, že je správně, a poptávku může poslat z první obrazovky.

<!-- tech -->
`src/screens/TourPage.tsx`; photos in `src/data/tourPhotos.ts`, shared with `home-mobile/parts.tsx`. The H1 keeps the full SEO title, split at the dash. The hero now uses the AVIF/WebP sizes instead of the original file.
