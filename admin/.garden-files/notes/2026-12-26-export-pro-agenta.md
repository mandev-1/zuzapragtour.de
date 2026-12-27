---
type: feat
scope: analytika
commit: vysvětlit v exportu test prohlídek a měření bez cookies
---

### Všechna data z webu připravená pro AI agenta (schema v2)

- **Co je jinak:** Tlačítko „Pro agenta“ je teď jak v Analytice webu, tak na Přehledu a otevírá dialog s volbou období (`7 / 30 / 90 dní` nebo `Vše od 6. 10.`), formátu (`Souhrn JSON`, `Vše JSON`, `JSONL`, `Markdown brief`), možností vynechat podezřelé boty a živým přehledem kvality dat (chybějící dny, podezřelé špičky, pokrytí časem na stránce, velikost souboru). Export odděluje návštěvy od počtu kliků, doplňuje kopie e-mailu/telefonu, výkon článků, prohlídek, tlačítek, trychtýř formuláře, hodinovou mapu, katalog, původní URL aliasů (DE/EN) i anonymní souhrn Google hodnocení. Chybná ne-JSON odpověď endpointu se už neschová jako prázdné `0` návštěv. Export vysvětluje i test prohlídek na počítači a změny v měření z 26. 12. 2026. Záložka A/B testy z menu zmizela.
- **Proč:** Předchozí jednoúčelový JSON míchal kliky s návštěvami, vynechával kopie, tabulky článků/prohlídek/tlačítek i katalog, ztrácel původní EN/DE URL a neměl kontrolu kvality dat ani heuristiku na boty.
- **Co tím získáš:** Přesnější a bezpečnější podklady pro AI agenta — kompaktní souhrn nebo Markdown vložíš rovnou do chatu, plný JSON/JSONL dáš do analýzy a přitom v něm pořád nejsou jména, e-maily, texty poptávek, IP adresy ani náhodná ID návštěv.

<!-- tech -->
Upgraded `src/components/admin/stats/agentExport.ts` to schema v2 (typed, pre-computed tables, `kvalitaDat`, heuristic bot detection, `souhrn`/`vse`/`jsonl`/`markdown` serializers, optional Google aggregate rating without PII, and explicit list of unmeasured upstream metrics). Added `src/components/admin/stats/AgentExportModal.tsx` wired into `StatsDashboard.tsx` and `AdminSuite.tsx` (Overview header). Hardened `src/components/admin/stats/statsData.ts` with strict JSON parsing (`readJsonStrict`) so HTML 200 fallbacks throw real errors instead of caching empty days, plus preserved `rawPath`, `rawTour`, `rawKind`, `tEst`, `synth` and dynamic `ds.dates` extension beyond 800 days. `AbTestPanel.tsx` and `/ab-test` remain removed; `ab-results` proxy stays for context export.
