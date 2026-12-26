---
type: feat
scope: web
commit: čtyři podoby sekce s prohlídkami na počítači k výběru
---

### Výběr prohlídek na úvodní stránce: čtyři nové podoby k výběru

- **Co je jinak:** Sekce „Jede Tour beginnt mit Ihrer Neugier“ má na počítači vedle původního seznamu čtyři nové podoby: rozkládací leporello, večerní scénu s velkou fotkou, obrazárnu se zlatými rámy a světlé karty s velkými fotkami. Všechny mají krátké názvy, hlavní místa, délku, větší písmo a jasnou cestu na stránku prohlídky. Václav-Havel-Tour má novou ostrou fotku Národního muzea, u kterého prohlídka začíná. Host zatím vidí původní seznam, nové podoby se přepínají jen v Gui.
- **Proč:** Seznam měl dlouhé názvy pro vyhledávače na tři řádky, drobné písmo, malé neostré fotky a žádné tlačítko.
- **Co tím získáš:** Vybereš podobu, která sedí ke značce a přivede víc hostů na stránku prohlídky.

<!-- tech -->
`src/components/home-tours/` (`HomeTours.tsx` is the Gui switch, set `touren`), `src/styles/home-tours.css`. Data in `shared.tsx` come from the same translation keys as the mobile cards. Leporello animates registered custom properties and only changes transforms and clips, so hovering causes no layout shift. The museum photo is CC0, see `public/images/ZDROJE.md`.
