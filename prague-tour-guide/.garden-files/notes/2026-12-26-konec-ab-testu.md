---
type: feat
scope: web
commit: ukončit a/b test úvodní stránky na mobilu
---

### Odebráno: A/B test úvodní stránky na mobilu

- **Co je jinak:** Všichni na telefonu vidí stejnou, novou úvodní stránku s tlačítkem na poptávkový formulář. Varianta s WhatsAppem i testovací cookie jsou pryč, také ze zásad ochrany údajů.
- **Proč:** Test při malé návštěvnosti neukázal prokazatelného vítěze.
- **Co tím získáš:** Každý host dostane tu nejlepší podobu webu a web na mobilu načítá méně dat.

<!-- tech -->
Removed `ab-home.ts`, `ab-event.mjs`, `abTest.ts`, `AbTracker.tsx`, `HomeMobileV2.tsx`, `home-ab.css` and the texts only variant B used. `ab-results.mjs` and the `ab-home` store stay for the admin export. `home-mobile.css` uses `:root` to keep the selectors' former specificity.
