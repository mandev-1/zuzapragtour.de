---
type: feat
scope: web
commit: kalendář webu a vzkaz od Zuzany k vánočnímu trhu
---

### Vánoční nabídka se zapíná a vypíná sama

- **Co je jinak:** Vedle článků zve Zuzana s velkou fotkou a vlastním vzkazem na vánoční trh na Staroměstském náměstí. Na mobilu a tabletu je vzkaz přímo v článku, zhruba ve čtvrtině textu. Nabídka běží každý rok od 23. září do 5. ledna a text se mění podle toho, jestli trh teprve otevře, běží, nebo brzy skončí. Od 1. listopadu se podle trhu řídí i texty v úvodu hlavní stránky, které dřív mluvily o vánočním trhu celý rok.
- **Proč:** Data byla na několika místech a jedno platilo jen pro rok 2027. Po svátcích by na webu zůstala stará nabídka a příští Vánoce by se nic nespustilo.
- **Co tím získáš:** Na svátky se nemusí myslet. Nová sezónní akce je jeden záznam v kalendáři a na libovolný den se dá podívat předem.

<!-- tech -->
Kalendář je v `src/plan/plan.ts`, pravidla v `schedule.ts`, v komponentě `usePlan('christmasMarket')`. Náhled dne: `?datum=2027-12-01`, konec `?datum=heute`. Přehled `npm run plan`, testy `npm run test:plan`. Přes kalendář jde i zima, Santova čepice a pauza A/B testů. Sloupec u článků: `src/components/blog/ArticleSide.tsx`, vzkaz i jeho místo v textu: `MarketNote.tsx`.
