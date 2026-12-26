---
type: feat
scope: web
commit: stránka hodnocení na mobilu jako dopis od zuzany
---

### Hodnocení na mobilu je osobní dopis od Zuzany

- **Co je jinak:** Stránka „Bewerten“ má na mobilu místo velké fotky města krátký dopis s fotkou Zuzany a podpisem. Pod ním je velké tlačítko na Google s jeho logem a klidnější tlačítko na TripAdvisor.
- **Proč:** Dvě stejně výrazná tlačítka si konkurovala a k hodnocení se host dostal až na konci obrazovky.
- **Co tím získáš:** Host po prohlídce dostane osobní prosbu a hned vidí, kam klepnout, i na předním displeji Foldu.

<!-- tech -->
`src/components/bewerten/ReviewLetter.tsx`, used in `src/screens/BewertenPage.tsx` below 768px. No star gate: both platforms stay visible and the text asks for a review, not for five stars (Google policy).
