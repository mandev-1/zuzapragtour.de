---
type: feat
scope: web
commit: měřit návštěvnost jen se souhlasem a doplnit impressum
---

### Statistika běží jen se souhlasem a web má Impressum

- **Co je jinak:** Při první návštěvě se web zeptá, jestli smí měřit návštěvnost. Tlačítka „Ablehnen“ a „Zustimmen“ jsou stejně výrazná a bez souhlasu se nic neměří. Volbu jde kdykoli změnit v patičce pod „Cookie-Einstellungen“. Mapy a videa v článcích se načtou až po kliknutí a místo okna TripAdvisoru je na úvodní stránce karta s odkazem. Přibyla stránka „Impressum“, zásady ochrany údajů a obchodní podmínky mají nové znění.
- **Proč:** Statistika běžela u každého bez ptaní a TripAdvisor, mapy i videa se načítaly samy.
- **Co tím získáš:** Host sám rozhoduje, co o něm web ví, a v patičce hned najde, kdo web provozuje. Ve statistikách budou jen hosté, kteří souhlasili, takže čísla budou nižší než dřív.

<!-- tech -->
`PrivacyControls.tsx` mounts `AnalyticsTracker` and `AbToursTracker` only after consent (`src/utils/consent.ts`, cookie `zpt_consent`, 180 days). `track.mjs`, `ab-tours-event.mjs` and `ab-tours.ts` check the same cookie. Embeds wait for a click (`journalMaps.ts`, `BlogPostPage.tsx`). The AdSense loader is gone and `ADSENSE_ENABLED` is fixed to `false`. Statistics are kept without a time limit, so `PrivacyPage.tsx` names no deletion period for them.
