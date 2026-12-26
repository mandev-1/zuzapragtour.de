---
type: feat
scope: web
commit: na stránce s poptávkou skrýt „tour buchen“ v hlavičce
---

### Formulář a stránka Zuzany využijí celý displej iPhonu Duo a Galaxy Z Fold 8

- **Co je jinak:** Celý poptávkový formulář se vejde na jednu obrazovku, naležato jako otevřená kniha, na výšku jako rozepsaný dopis Zuzaně, do kterého host jen doplní jméno, touru, termín a e-mail. Galaxy Z Fold 8 ukazuje dopis na předním displeji (celý i s tlačítkem bez posouvání) i rozložený na výšku, rozložený naležato knihu. Vpředu dopis hned říká, že stačí jméno a e-mail, a jediné výrazné tlačítko je to odesílací. Na stránce s poptávkou už v hlavičce na žádném zařízení není „Tour buchen“, vedlo by na tutéž stránku. Stránka „Über Zuzana“ začíná velkým portrétem a hned u něj je tlačítko na poptávku a telefon.
- **Proč:** Duo dostávalo roztaženou verzi pro telefon s prázdnými místy, formulář se musel dlouho posouvat a portrét začínal až dole.
- **Co tím získáš:** Návštěvníci s Duem hned vidí, kdo je provede, a poptávku pošlou bez posouvání.

<!-- tech -->
`fold:` = Fold front display (416×657): uses `min-device-aspect-ratio`, so ordinary phones with a short window (browser bar, keyboard) keep the normal form. `duo-tall:` starts at 680px height, for the unfolded Fold with browser bars. Tailwind variants `duo:` / `duo-tall:` / `fold:` in `tailwind.config.js`; `DUO_QUERY` in `src/config/duo.ts` must stay in sync. Adapted: `Contact.tsx` (`/book`, `/contact`) and `ZuzanaManovaPage.tsx`. `.enquiry-form` removes the stacking context of `<main>` so the form (z 31) sits above the summer light (z 30). Upright, `src/components/contact/LetterEnquiry.tsx` replaces the form (same fields without phone). After submit the page jumps to the top instantly on every viewport; a smooth scroll was cancelled by the height change.
