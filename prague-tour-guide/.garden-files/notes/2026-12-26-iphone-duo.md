---
type: feat
scope: web
commit: poptávka na výšku jako dopis a velký portrét na iphone duo
---

### Formulář a stránka Zuzany využijí celý displej iPhonu Duo

- **Co je jinak:** Celý poptávkový formulář se vejde na jednu obrazovku, naležato jako otevřená kniha, na výšku jako rozepsaný dopis Zuzaně, do kterého host jen doplní jméno, touru, termín a e-mail. Stránka „Über Zuzana“ začíná velkým portrétem a hned u něj je tlačítko na poptávku a telefon.
- **Proč:** Duo dostávalo roztaženou verzi pro telefon s prázdnými místy, formulář se musel dlouho posouvat a portrét začínal až dole.
- **Co tím získáš:** Návštěvníci s Duem hned vidí, kdo je provede, a poptávku pošlou bez posouvání.

<!-- tech -->
Tailwind variants `duo:` / `duo-tall:` in `tailwind.config.js`; `DUO_QUERY` in `src/config/duo.ts` must stay in sync. Adapted: `Contact.tsx` (`/book`, `/contact`) and `ZuzanaManovaPage.tsx`. `.enquiry-form` removes the stacking context of `<main>` so the form (z 31) sits above the summer light (z 30). Upright, `src/components/contact/LetterEnquiry.tsx` replaces the form (same fields without phone). After submit the page jumps to the top instantly on every viewport; a smooth scroll was cancelled by the height change.
