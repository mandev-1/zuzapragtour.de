---
type: fix
scope: web
commit: nabízet prohlídky jen v němčině
---

### Opraveno: web už nikde neslibuje prohlídky v angličtině

- **Co je jinak:** Stránky prohlídek ve vyhledávači a v náhledu odkazu uvádějí jen němčinu. Totéž platí pro články o výběru průvodce a o jednom dni v Praze.
- **Proč:** Zuzana provádí jen německy, ale starší texty slibovaly i angličtinu a češtinu.
- **Co tím získáš:** Nikdo nenapíše kvůli prohlídce, kterou Zuzana nenabízí.

<!-- tech -->
Texts in `route-meta.json`, `route-content.json`, `blogTranslations.ts`, the draft `how-to-choose-prague-tour-guide.json` and their old generator `generate-route-meta.cjs`.
