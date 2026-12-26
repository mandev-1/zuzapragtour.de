---
type: fix
scope: analytika
commit: zmensit mapu clanku aby se vesla na obrazovku
---

### Opraveno: Mapa článků se teď vejde celá na obrazovku

- **Co je jinak:** Graf „Mapa článků“ v záložce Obsah má širší a nižší poměr stran, větší pravý okraj pro bubliny s hodně kontakty a přesnější popisek („Modrá“ místo „Červená“).
- **Proč:** Na širokém monitoru se původní SVG roztáhlo na víc než 500 px na výšku a spodní polovina grafu zmizela pod okrajem okna.
- **Co tím získáš:** Všechny čtyři kvadranty, osy i popisek pod grafem vidíš najednou bez scrollování.

<!-- tech -->
Adjusted `scatter()` SVG viewBox in `src/components/admin/stats/StatsDashboard.tsx` (`1120×260`, `L=54`, `R=28`, `maxHeight: 310`) and corrected the blue quadrant copy plus vertical spacing in `src/components/admin/stats/DashboardView.tsx`.
