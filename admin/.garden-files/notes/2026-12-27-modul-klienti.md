---
type: feat
scope: klienti
commit: evidence poptávek a oddělený účet pro karlu
---

### Klienti: evidence poptávek s vlastním přístupem pro Karlu

- **Co je jinak:** Klienti ukazují každou poptávku se stavem, požadovaným a potvrzeným termínem, počtem osob, dalším krokem a datem, kdy se ozvat. Poptávku z formuláře přidáš jedním kliknutím, zprávu z e-mailu nebo WhatsAppu stačí vložit a kontakt se vyplní sám. Časová osa ukazuje, kdo co změnil. V Nastavení jde založit a kdykoli vypnout účet `karla-agent`, který vidí jen Klienty a nemůže mazat, exportovat, potvrzovat termíny ani měnit cenu.
- **Proč:** Poptávky byly roztroušené po e-mailu, WhatsAppu a Netlify a nikde nebylo vidět, komu je potřeba odpovědět.
- **Co tím získáš:** Všechny skupiny jsou na jednom místě, nikdo si navzájem nepřepíše změny a aplikace upozorní na duplicity, obsazený termín i nesedící rok.

<!-- tech -->
`netlify/lib/leads.mjs` holds all rules (validation, roles, idempotency by source + externalId, version check with 409, timeline, audit), `netlify/lib/accounts.mjs` the account (scrypt, read on every request). Netlify Blobs stores `leads` and `accounts`; dev uses files in the gitignored `admin/.netlify/`. `npm test` runs the acceptance tests. Replaces the contact store `crm` and `PlannedModule`. New dependency `@netlify/blobs`, `FORMS_API_TOKEN` for form submissions.
