---
type: feat
scope: prehled
commit: umoznit vyrazeni testovaciho dne z grafu navstevnosti
---

### Vyřazení dne z grafu návštěvnosti

- **Co je jinak:** V grafu „Vývoj návštěvnosti“ na Přehledu jde kliknout na libovolný den a přímo v připnutém okně vybrat **Vyřadit tento den**. Vyřazené dny se uloží v prohlížeči, odečtou se ze všech karet, trendu, grafu zdrojů, aktivity i CSV exportu a promítnou se i v sekci Analytika webu. V legendě grafu zůstávají jako odnímatelné štítky (`Vyřazeno: …`) a v samotném grafu jako jemná čárkovaná značka, takže je kdykoli vrátíš jediným kliknutím.
- **Proč:** Při vlastním testování webu vznikne v grafu skoková špička, která zkresluje celkový trend i měřítko ostatních dnů.
- **Co tím získáš:** Jedním kliknutím odfiltruješ testovací den ze statistik, graf se automaticky přepočítá na reálný provoz a den můžeš kdykoli bez ztráty dat obnovit.

<!-- tech -->
Added `src/lib/excludedDays.ts` (`localStorage` key `zpt_excluded_days_v1`). `Overview.tsx` pins a clicked day in `.zov-tip.is-pinned`, filters `S.aggregate` and activity feed by excluded day keys, skips excluded points on the SVG curve while keeping baseline markers, and renders restore chips in `.zov-legend`. `StatsDashboard.tsx` honors the same excluded days in `filt()` and its `agg()` cache key.
