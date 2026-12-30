---
type: feat
scope: klienti
commit: otevřít návrh ve výchozí poště s HTML ve schránce
---

### Klienti: evidence poptávek s vlastním přístupem pro Karlu

- **Co je jinak:** Klienti ukazují každou poptávku se stavem, požadovaným a potvrzeným termínem, počtem osob, dalším krokem a datem, kdy se ozvat. Poptávku z formuláře přidáš jedním kliknutím, zprávu z e-mailu nebo WhatsAppu stačí vložit a kontakt se vyplní sám. Nahoře v poptávce je vždy další krok a kdo je na řadě, pod ním krátký přehled; formulář se otevře až přes Upravit. Seznam jde zúžit na poptávky, které čekají na nás nebo na klienta, a číslo v menu ukazuje ty zapomenuté. Kalendář ukazuje potvrzené prohlídky s průvodcem, délkou a kolizemi. Nabídka se spočítá z ceny průvodce a vstupů a vznikne z ní návrh německého e-mailu, který nic neodesílá sám. V detailu klienta lze upravit a zkopírovat německé HTML poděkování s prosbou o recenzi a doporučení známým a kolegům. Tlačítko Otevřít v poště předvyplní adresáta a předmět a zkopíruje formátovaný text k vložení. Časová osa ukazuje, kdo co změnil. V Nastavení jde založit a kdykoli vypnout účet `karla-agent`, který vidí jen Klienty a nemůže mazat, exportovat, potvrzovat termíny ani měnit cenu. S tokenem z Nastavení může Karla pracovat i přes API, se stejnými omezeními.
- **Proč:** Poptávky byly roztroušené po e-mailu, WhatsAppu a Netlify a nikde nebylo vidět, komu je potřeba odpovědět.
- **Co tím získáš:** Všechny skupiny jsou na jednom místě, nikdo si navzájem nepřepíše změny a aplikace upozorní na duplicity, obsazený termín i nesedící rok.

<!-- tech -->
`netlify/lib/leads.mjs` holds all rules (validation, roles, idempotency by source + externalId, version check with 409, timeline, audit), `netlify/lib/accounts.mjs` the account (scrypt, read on every request). Netlify Blobs stores `leads` and `accounts`; dev uses files in the gitignored `admin/.netlify/`. `npm test` runs the acceptance tests. Replaces the contact store `crm` and `PlannedModule`. New dependency `@netlify/blobs`, `FORMS_API_TOKEN` for form submissions. Turn, attention and collisions live in `netlify/lib/followup.mjs`, quotes in `src/lib/quote.ts`, the REST API in `netlify/lib/api.mjs` (`/api/v1`, hashed bearer token, 365 days).
