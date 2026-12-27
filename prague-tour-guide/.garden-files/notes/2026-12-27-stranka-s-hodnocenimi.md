---
type: feat
scope: web
commit: stránka s hodnoceními a odkazy na jejich zdroje
---

### Hodnocení hostů: vlastní stránka a odkazy na zdroje

- **Co je jinak:** Pod citáty hostů na úvodní stránce vede zdroj (TripAdvisor, TourHQ) přímo na danou platformu a je napsaný čitelným písmem. Nová stránka `/bewertungen` odpovídá na to, co hosty zajímá před poptávkou: jestli je prohlídka soukromá, jestli se přizpůsobí, kolik stojí, jestli se platí záloha a co se stane po odeslání. K odpovědím patří citáty hostů doslova, u každého odkaz na zdroj. Fotka Zuzany s tlačítkem do poptávkového formuláře zůstává při čtení na očích, na mobilu tlačítko u spodního okraje. Na rozloženém iPhonu Duo je portrét vlevo a odpovědi s hodnoceními vpravo, stejně jako na počítači. Dole je přehled platforem včetně Googlu. Dostaneš se na ni z úvodní stránky i z patičky, na počítači i na mobilu.
- **Proč:** Zdroj byl jen drobný popisek bez odkazu, takže si hodnocení nešlo ověřit.
- **Co tím získáš:** Host si jedním kliknutím přečte hodnocení tam, kde vzniklo, a ze stránky může rovnou poslat poptávku.

<!-- tech -->
Data in `src/data/reviews.ts`: the homepage takes the first three, `/bewertungen` pairs quotes with answers by hand. Screen `src/screens/BewertungenPage.tsx`, styles `src/styles/bewertungen.css`; the scale from 2000px comes from `legal-wide.css`. From 2000px the homepage cards share one place, so `z-index` follows `--shown` and only the visible link takes the click.
