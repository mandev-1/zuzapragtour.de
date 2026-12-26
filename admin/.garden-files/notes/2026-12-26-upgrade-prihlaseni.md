---
type: fix
scope: auth
commit: odstranit hardcoded e-maily a vylepsit prihlasovaci obrazovku
---

### Čistší přihlášení bez natvrdo zapsaných e-mailů

- **Co je jinak:** Z přihlašovací karty zmizelo nevyužívané pole e-mailu i odkaz s osobním e-mailem pro obnovu hesla. Přibylo zobrazení/skrytí hesla, nápověda k obnově přímo v kartě, česká chybová hláška v červeném rámečku a volba „Zůstat přihlášen (12 h)“, která teď opravdu rozhoduje o délce relace.
- **Proč:** Přihlášení ověřuje pouze heslo (`ADMIN_PASSWORD`), takže pole e-mailu i natvrdo vložené adresy mátly a zbytečně odhalovaly osobní kontakty.
- **Co tím získáš:** Rychlejší, srozumitelnější a bezpečnější přihlášení bez zveřejněných osobních e-mailů.

<!-- tech -->
`src/components/LoginGate.tsx`: removed unused email input (`zuzanamanova@email.cz`) and hardcoded `mailto:` (`martin.man1@hotmail.com`); added password visibility toggle, inline help panel, accessible error alert styling, and `remember` wiring. `src/lib/api.ts`, `netlify/functions/login.mjs`, `netlify/lib/auth.mjs`: wired `remember` to toggle `Max-Age` (12 h vs. session cookie) and localized login error messages to Czech.
