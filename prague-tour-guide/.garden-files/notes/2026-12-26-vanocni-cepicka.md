---
type: feat
scope: web
commit: přidat vánoční čepičku na tlačítko touren
---

### Vánoční čepička na úvodní stránce

- **Co je jinak:** Na mobilu a iPhonu Duo má tlačítko „Touren“ v úvodu stránky na pravém rohu malou Santovu čepičku. Je tam od 1. prosince a na Tři krále, 6. ledna, zmizí.
- **Proč:** Drobná sváteční nálada pro hosty, kteří plánují cestu do Prahy kolem Vánoc.
- **Co tím získáš:** Web je o svátcích milejší a čepička se schová sama, každý rok znovu.

<!-- tech -->
`SantaHat` in `src/components/home-mobile/parts.tsx`, an inline SVG. Its dates are `isChristmas` in `src/config/season.ts`, checked by the visitor's clock after hydration, because the site is a static export and a build date would go stale.
