---
type: feat
scope: klienti
commit: postavit osobní CRM s kontakty z poptávek a zpráv
---

### Klienti: osobní CRM z poptávek, e-mailů a WhatsAppu

- **Co je jinak:** Stránka `/klienti` už není jen plán. Nahoře jsou nové poptávky z formulářů na webu a jedním kliknutím se z nich stane kontakt. Zprávu z e-mailu nebo WhatsAppu stačí vložit do okna „Přidat kontakt“ a jméno, e-mail, telefon a jazyk se vyplní samy. Každý kontakt má stav, datum „Ozvat se“, poznámku, historii zpráv a svoje rezervace.
- **Proč:** Kontakty byly roztroušené po e-mailu, WhatsAppu a Netlify a nikde nebylo vidět, komu je potřeba odpovědět.
- **Co tím získáš:** Všichni zájemci jsou na jednom místě. Když se stejný člověk ozve znovu, zpráva se přidá k němu a nevznikne druhý kontakt.

<!-- tech -->
`ClientsPanel.tsx` + `src/lib/contacts.ts` (model, message parser, matching by e-mail or last 9 phone digits). `netlify/functions/crm.mjs` stores contacts in the Netlify Blobs store `crm` (one key per contact; logic in `netlify/lib/crm.mjs`), `netlify/functions/enquiries.mjs` reads Netlify Forms and needs `FORMS_API_TOKEN`. Under `npm run dev` contacts go to the gitignored `admin/.netlify/crm-dev.json` and the enquiries are samples. New dependency `@netlify/blobs`.
