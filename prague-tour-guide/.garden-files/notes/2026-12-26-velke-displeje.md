---
type: feat
scope: web
commit: využít na úvodní stránce celou šířku velkého displeje
---

### Úvodní stránka na velkém displeji od kraje ke kraji

- **Co je jinak:** Od šířky okna 1600 px, tedy na velkých monitorech a ve 4K, vyplní každá část úvodní stránky celou šířku displeje. Nadpis stojí na obloze vedle věží Týnského chrámu, citát nad celým Karlovým mostem, Zuzanin portrét sahá až k levému kraji a fotky z prohlídek nemají okraje. Slova hostů se při posouvání střídají po jednom jako titulky ve filmu. Písmo, fotky i mezery rostou s velikostí okna a hlavička, text i patička začínají na stejné svislé lince. Na menších počítačích a na mobilu se nic nemění.
- **Proč:** Na velkém monitoru zůstávala stránka v úzkém sloupci uprostřed. Při šířce 2560 px bylo po stranách asi 740 px prázdných a drobné popisky se špatně četly.
- **Co tím získáš:** Kdo web otevře na velkém displeji, uvidí Prahu přes celou obrazovku a všechno přečte bez přibližování. Ostatní stránky mají zatím původní šířku.

<!-- tech -->
`src/styles/home-wide.css`: plain CSS in `@media (min-width: 1600px)`, scoped by `.home-premium-root`, which only the desktop `Home` has. `--u` is 1px in a 1600px window and 2.4px in a 3840px one, the root font size grows more slowly (16px to 27px), `--edge` is the common margin. The `hw-*` classes in `Home.tsx`, `HomeManifesto.tsx` and `HomeReviews.tsx` are its hooks. Guest quotes one by one need a window at least 580px high and no reduced motion, otherwise they stay in three columns. The consent bar and the review button in the footer are sized in px, so they are adjusted here too. `generate-responsive-images.cjs` now makes photos up to 2560px wide. Two other versions (Plátno, Magazín) were dropped before the first commit.
