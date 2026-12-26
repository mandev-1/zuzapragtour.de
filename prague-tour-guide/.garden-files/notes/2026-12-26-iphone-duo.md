---
type: feat
scope: web
commit: rozložit poptávkový formulář pro iphone duo jako knihu
---

### Poptávkový formulář se na iPhonu Duo vejde na jednu obrazovku

- **Co je jinak:** Na rozloženém displeji naležato je vlevo výběr tour a vpravo kontakt a zpráva. Po odeslání se ukáže poděkování s portrétem Zuzany. Na výšku je formulář hned nahoře.
- **Proč:** Duo dostávalo roztaženou verzi pro telefon s prázdnými místy a formulář se musel dlouho posouvat.
- **Co tím získáš:** Návštěvníci s Duem pošlou poptávku bez posouvání.

<!-- tech -->
Tailwind variants `duo:` / `duo-tall:` in `tailwind.config.js`; `DUO_QUERY` in `src/config/duo.ts` must stay in sync. `Contact.tsx` (`/book`, `/contact`) is adapted. After submit the page jumps to the top instantly on every viewport; a smooth scroll was cancelled by the height change.
