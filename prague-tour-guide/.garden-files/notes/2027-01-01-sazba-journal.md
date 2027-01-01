---
type: style
scope: journal
commit: červený úvod článků a postranní karty s prohlídkou
---

### Nová sazba článků v Journalu

- **Co je jinak:** Článek začíná titulkem, úvodem a údaji o autorce na teplé cihlové červené. Velká fotografie přes ni přesahuje do bílé stránky. Na širokých obrazovkách je vedle článku sloupec s doporučenou prohlídkou a kontaktem, který zůstává vidět při čtení. Odkazy, čísla míst a tlačítka mají stejnou červenou.
- **Proč:** Modrošedý úvod rozdělený na půl působil chladně a fotku ořezával. Cesta k prohlídce byla až na konci článku.
- **Co tím získáš:** Fotka má víc místa, text začíná na stejné hraně jako titulek a na prohlídku se dá zeptat odkudkoli z článku.

<!-- tech -->
Vše je v `src/styles/journal-article.css`, sloupec v `src/components/blog/ArticleSide.tsx` (`.journal-side`, od 1200 px, oblast `article-side`). Tam, kde je vidět, se neukazuje `BlogPromo`.
