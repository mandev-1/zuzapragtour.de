---
type: feat
scope: admin
commit: přidat export pro agenta a odebrat panel A/B testu
---

### Všechna data z webu v jednom souboru pro AI agenta

- **Co je jinak:** V Analytice webu je vedle CSV tlačítko „Pro agenta“. Stáhne jeden soubor se všemi návštěvami od 6. října, souhrny podle dne, zdroje, zařízení a varianty, výsledky ukončeného A/B testu a vysvětlivky k číslům. Záložka A/B testy z menu zmizela.
- **Proč:** V CSV chybělo zařízení, varianta i cesta návštěvníka, takže z něj nešlo poznat, co na webu funguje. Test skončil.
- **Co tím získáš:** Soubor stačí předat agentovi a zeptat se. Jména, e-maily ani texty poptávek v něm nejsou.

<!-- tech -->
`src/components/admin/stats/agentExport.ts`, button in `DashboardView.tsx`. `AbTestPanel.tsx` and the `/ab-test` route are gone; the `ab-results` proxy stays for the export. The `editorRef` type in `SelectionToolbar.tsx` now allows `null` (React 19 types), which had been failing `npm run build`.
