---
type: feat
scope: web
commit: napojit leporello a večerní scénu na posouvání stránky
---

### Výběr prohlídek na úvodní stránce: prohlídky se střídají s posouváním

- **Co je jinak:** Sekce „Jede Tour beginnt mit Ihrer Neugier“ má na počítači vedle původního seznamu dvě nové podoby. U obou se obrazovka na chvíli zastaví a s posouváním stránky projede všech šest prohlídek. Leporello se při příjezdu rozloží a pak otevírá jeden obrázek Prahy po druhém. Ve večerní scéně sjíždí po seznamu vstupenka s útržkem „Tour ansehen“ a velká fotka se mění s ní. Vybírat jde dál i myší nebo klávesnicí. Obrazárna a karty s velkými fotkami z výběru vypadly. Host zatím vidí původní seznam, nové podoby se přepínají jen v Gui.
- **Proč:** Seznam měl dlouhé názvy pro vyhledávače na tři řádky, drobné písmo, malé neostré fotky a žádné tlačítko. Kdo jen posouval stránku, viděl fotku jen u první prohlídky, ostatní se ukázaly až po najetí myší.
- **Co tím získáš:** Kdo stránku projede, uvidí všech šest prohlídek s velkou fotkou a jasnou cestou na jejich stránku. Zbývá vybrat jednu ze dvou podob.

<!-- tech -->
`src/components/home-tours/`: `HomeTours.tsx` is the Gui switch (set `touren`), `scrollStory.ts` turns the page scroll (native, smoothed by Lenis) into CSS variables on a sticky section, `src/styles/home-tours.css` does the rest with transforms, clips and opacity only. Windows lower than 560px and reduced motion get an ordinary section. Data in `shared.tsx` come from the same translation keys as the mobile cards. The Václav-Havel-Tour photo of the National Museum is CC0, see `public/images/ZDROJE.md`. The two dropped versions are in commit `f2a5ab0`.
