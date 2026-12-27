---
type: feat
scope: rezervace
commit: postavit modul rezervace s kalendarem a zadosti o recenzi
---

### Funkční modul Rezervace s žádostí o recenzi na 1 klik

- **Co je jinak:** Ze stránky `/rezervace` zmizel zástupný text „Připravovaný modul“ i štítek `PLÁN` v menu. Nový modul ukazuje přehled termínů v kompaktní tabulce i měsíčním kalendáři, umožňuje rychle přidat hosta (z formuláře, WhatsAppu, e-mailu nebo telefonu), měnit stav (`Poptáno → Potvrzeno → Proběhlo → Recenze vyžádána → Zrušeno`), exportovat CSV a u proběhlých prohlídek jedním kliknutím připravit německou nebo anglickou žádost o recenzi přes e-mail (`mailto:`), WhatsApp (`wa.me`) nebo kopírování.
- **Proč:** Máma zatím evidenci nedělá, takže potřebuješ jednoduchý poloautomatický nástroj, kam rychle dopíšeš hosty i z WhatsAppu a pohodlně po nich pošleš „rate my tour“.
- **Co tím získáš:** Na jednom místě vidíš, kdo jde na prohlídku, kdo ještě nemá potvrzený termín a komu po prohlídce ještě nebyla poslaná žádost o hodnocení.

<!-- tech -->
Added `src/lib/bookings.ts` (model, DE/EN review templates, CSV export, `fetchBookings` with `localStorage` persistence) and `src/components/admin/BookingsPanel.tsx` (KPI strip, status filters, search, inline status select, list + month calendar views, add/edit modal, 1-click review request modal). Wired into `src/components/admin/AdminSuite.tsx` (removed `PLÁN` badge and added header actions). Added dev-only `MOCK_BOOKINGS` in `vite.mocks.mjs` and `/.netlify/functions/bookings` route in `vite.config.ts`. Production backend storage (Netlify Blobs / Netlify Forms sync) is ready to be plugged in next.
