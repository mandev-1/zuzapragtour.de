---
type: feat
scope: web
commit: odstranit okno se souhlasem a měřit bez cookies
---

### Statistika bez cookies a bez okna, web má Impressum

- **Co je jinak:** Web měří návštěvnost bez cookies a neukazuje kvůli tomu žádné okno. Kdo nechce být počítán, vypne statistiku tlačítkem na stránce „Datenschutz“. Mapy a videa v článcích se načtou až po kliknutí a místo okna TripAdvisoru je na úvodní stránce karta s odkazem. Přibyla stránka „Impressum“, zásady ochrany údajů a obchodní podmínky mají nové znění.
- **Proč:** Okno se souhlasem zakrývalo hlavní tlačítka na první obrazovce a TripAdvisor, mapy i videa se dřív načítaly samy.
- **Co tím získáš:** Host hned vidí tlačítko na poptávku a ve statistikách jsou zase všichni kromě těch, kdo měření vypnuli. Obnovení stránky se počítá jako nová návštěva.

<!-- tech -->
`Statistics.tsx` mounts the trackers, `src/utils/statistics.ts` holds the opt-out (`zpt_notrack`) and clears the old cookies; an earlier "Ablehnen" stays an opt-out. The visit ID lives in memory only. Embeds wait for a click (`journalMaps.ts`, `BlogPostPage.tsx`). `ADSENSE_ENABLED` is fixed to `false`.
