---
type: feat
scope: web
commit: přizpůsobit impressum a datenschutz velkým displejům
---

### Úvodní stránka na velkém displeji od kraje ke kraji

- **Co je jinak:** Od šířky okna 2000 px, tedy na QHD monitorech a ve 4K, vyplní každá část úvodní stránky celou šířku displeje. Nadpis stojí na obloze vedle věží Týnského chrámu, citát nad celým Karlovým mostem, Zuzanin portrét sahá až k levému kraji a fotky z prohlídek nemají okraje. Slova hostů se při posouvání střídají po jednom jako titulky ve filmu. Písmo, fotky i mezery rostou s velikostí okna a hlavička, text i patička začínají na stejné svislé lince. Impressum využívá celou šířku ve dvou sloupcích a Datenschutz je úzký sloupec u levého kraje. Na Full HD zůstává původní podoba stránky, jen úvodní fotka má velký nadpis na dvou řádcích dole vlevo jako na notebooku a pod domy je vidět i náměstí s lidmi. Na menších počítačích a na mobilu se nic nemění.
- **Proč:** Na velkém monitoru zůstávala stránka v úzkém sloupci uprostřed. Při šířce 2560 px bylo po stranách asi 740 px prázdných a drobné popisky se špatně četly.
- **Co tím získáš:** Kdo web otevře na velkém displeji, uvidí Prahu přes celou obrazovku a všechno přečte bez přibližování. Ostatní stránky mají zatím původní šířku.

<!-- tech -->
`src/styles/home-wide.css`: plain CSS in `@media (min-width: 2000px)`, scoped by `.home-premium-root`, which only the desktop `Home` has. `--u` is 1.25px in a 2000px window and 2.4px in a 3840px one, the root font size grows more slowly (18px to 27px), `--edge` is the common margin. The `hw-*` classes in `Home.tsx`, `HomeManifesto.tsx` and `HomeReviews.tsx` are its hooks. Guest quotes one by one need a window at least 580px high and no reduced motion, otherwise they stay in three columns. The review button in the footer is sized in px, so it is adjusted here too. From 1600 to 1999px only the hero has its own rules. `legal-wide.css` does the same for `/impressum` and `/privacy`. `generate-responsive-images.cjs` now makes photos up to 2560px wide. Two other versions (Plátno, Magazín) were dropped before the first commit.
