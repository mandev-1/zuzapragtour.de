---
type: feat
scope: blog
commit: nová podoba blogu zaměřená na „Prag Tourguide“
---

### Blog od kraje ke kraji a zaměřený na „Prag Tourguide“

- **Co je jinak:** Přehled blogu má nový vzhled přes celou šířku displeje. Nahoře je večerní Praha přes celou obrazovku s nadpisem „Ihr Prag-Tourguide zum Lesen“ a odkazem na doporučený článek, pod ním jsou tři články o výběru průvodce s odkazem na prohlídky. Následuje devět článků s velkými fotkami a všechny ostatní v přehledném seznamu. Stránkování zmizelo, filtr i hledání zůstaly.
- **Proč:** Na velkém displeji byl blog úzký sloupec uprostřed. Nadpis „Briefe aus Praha“ vyhledávačům neříkal, o čem stránka je, a na články z druhé a třetí stránky z přehledu nevedl odkaz, který by viděly.
- **Co tím získáš:** Google najde z jedné stránky všech 41 článků a pozná, že blog píše průvodkyně po Praze. Čtenář se od článků snadno dostane k prohlídkám.

<!-- tech -->
`Blog.tsx` and `journal-index.css` (v5). The guide band is `GUIDE_SLUGS`. `generate-responsive-images.cjs` now also makes 480/960/1600px versions of every article photo; a photo without them falls back to its thumbnail. Title and description changed in `app/blog/page.tsx`, `generate-route-meta.cjs` and `route-meta.json` (edited by hand, the generator stops with "Could not locate blogPosts array").
