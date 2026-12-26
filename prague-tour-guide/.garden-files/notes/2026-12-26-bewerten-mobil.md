---
type: feat
scope: web
commit: stránka hodnocení na počítači s denní a noční podobou
---

### Stránka hodnocení: osobní dopis na mobilu, den a noc na počítači

- **Co je jinak:** Stránka „Bewerten“ má na mobilu místo velké fotky města krátký dopis s fotkou Zuzany a podpisem. Pod ním jsou hvězdy, jedno velké tlačítko na Google a ujištění „Ein Satz genügt“. TripAdvisor je odkaz. iPhone Duo má na výšku i na šířku vlastní rozvržení s větší fotkou a celá stránka je v barvách webu.
- **Na počítači:** Přes den je Zuzana v červeném srdci taženém fixou, po západu slunce v Praze nebo v tmavém režimu svítí nad Hradem neonové srdce. Texty a rozvržení jsou stejné, hlavní tlačítko vede na Google a věta o pěti hvězdách je pryč.
- **Proč:** Dvě stejně výrazná tlačítka si konkurovala a k hodnocení se host dostal až na konci obrazovky.
- **Co tím získáš:** Host po prohlídce dostane osobní prosbu a hned vidí, kam klepnout, i na předním displeji Foldu.

<!-- tech -->
Desktop: `src/components/bewerten/ReviewDesktop.tsx` + `src/styles/bewerten-desktop.css`; night = `prefers-color-scheme: dark` or Prague sunset to sunrise (`src/config/daylight.ts`), set by an inline script before the first paint. `src/components/bewerten/ReviewLetter.tsx`, used in `src/screens/BewertenPage.tsx` below 768px and on the Duo in landscape (`duo:`). Photo crop comes from width and offset per screen. No star gate: both platforms stay visible and the text asks for a review, not for five stars (Google policy).
