---
type: perf
scope: journal
commit: posílat fotky článků ve velikosti podle obrazovky
---

### Články se načítají rychleji

- **Co je jinak:** Fotky v článcích se posílají v úsporném formátu a ve velikosti podle obrazovky. Na běžném monitoru váží fotky průměrného článku asi 280 KB místo 2,1 MB, nejtěžší článek klesl ze 7,5 MB na 330 KB.
- **Proč:** Články posílaly původní soubory z foťáku, i když zmenšené verze už existovaly.
- **Co tím získáš:** Článek se otevře rychleji, hlavně na mobilních datech. U nového článku stačí vložit fotku, zmenšené verze vzniknou samy.

<!-- tech -->
`scripts/generate-responsive-images.cjs` prochází text všech článků, `src/utils/articleImages.ts` balí `<img>` do `<picture>`. Úvodní fotka, související články a `BlogPromo` používají `ResponsivePicture`.
