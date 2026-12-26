---
type: style
scope: analytika
commit: predelat zajem o tury do kompaktniho moderniho pohledu
---

### Kompaktnější a modernější stránka „Zájem o túry“

- **Co je jinak:** Čtyři roztažené KPI karty nahradil jeden úzký pás metriky, velkou tabulku zmenšila kompaktní seřaditelná tabulka (`Zobrazení` / `Poptávky` / `Konverze`) s barevnými odznaky a blok „Odkud přišli & co udělali“ se přesunul rovnou vedle ní jako živý panel s pruhovými grafy zdrojů, zařízení, výsledků a přepínačem stránek vs. tlačítek.
- **Proč:** Původní stránka byla zbytečně vysoká (~1760 px), měla velké písmo a rozpad „Odkud přišli“ byl schovaný až pod obrazovkou.
- **Co tím získáš:** Všechny prohlídky i detail návštěvníků vidíš na jediné obrazovce najednou a kliknutím na řádek okamžitě filtruješ panel vpravo.

<!-- tech -->
Added `src/components/admin/stats/ToursView.tsx` and replaced the legacy `V.showTours` markup inside `DashboardView.tsx` with `{V.toursNode}`, produced by `toursVals()` in `StatsDashboard.tsx`.
