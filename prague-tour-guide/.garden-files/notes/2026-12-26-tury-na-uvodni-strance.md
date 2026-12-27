---
type: feat
scope: web
commit: zimní podoba večerní scény s prohlídkami
---

### Výběr prohlídek na úvodní stránce: prohlídky se střídají s posouváním

- **Co je jinak:** Sekce „Jede Tour beginnt mit Ihrer Neugier“ má na počítači místo původního seznamu dvě nové podoby. U obou se obrazovka na chvíli zastaví a s posouváním stránky projede všech šest prohlídek. Leporello se při příjezdu rozloží a pak otevírá jeden obrázek Prahy po druhém. Ve večerní scéně stojí vlevo šest názvů na tenkých linkách a u každého délka prohlídky. Otevřený název se přepíše zlatou kurzívou, linka pod ním zezlátne a místo délky se ukáže šipka. Vpravo je velká fotka a na ní papírová vstupenka s délkou, místem setkání a útržkem „Tour ansehen“. Když myš přejede na fotku, jde za ní světlo, ostatní názvy ustoupí, vstupenka se zvedne a začne se trhat. Nad vstupenkou se natrhne víc a při kliknutí nejvíc. Vybraná prohlídka zůstane otevřená i cestou myši na vstupenku. Kliknutí kamkoli na fotku otevře prohlídku, kterou ukazuje. Vybírat jde dál i myší nebo klávesnicí. Od prosince do konce února má scéna zimní podobu: tři prohlídky ukazují Prahu ve sněhu, přes fotku padá pár vloček a na vstupence leží sníh. Stromeček na Staroměstském náměstí po Třech králích vystřídá zasněžená mostecká věž. Obrazárna a karty s velkými fotkami z výběru vypadly. Kterou z obou podob host uvidí, rozhodne při každém načtení webu náhoda a web počítá, která vede k více poptávkám.
- **Proč:** Seznam měl dlouhé názvy pro vyhledávače na tři řádky, drobné písmo, malé neostré fotky a žádné tlačítko. Kdo jen posouval stránku, viděl fotku jen u první prohlídky, ostatní se ukázaly až po najetí myší.
- **Co tím získáš:** Kdo stránku projede, uvidí všech šest prohlídek s velkou fotkou a jasnou cestou na jejich stránku. Čísla pomůžou vybrat jednu ze dvou podob.

<!-- tech -->
`src/components/home-tours/`: `HomeTours.tsx` is the Gui switch (set `touren`), `scrollStory.ts` turns the page scroll (native, smoothed by Lenis) into CSS variables on a sticky section, `src/styles/home-tours.css` does the rest with transforms, clips and opacity only. Windows lower than 560px and reduced motion get an ordinary section. Data in `shared.tsx` come from the same translation keys as the mobile cards. The Václav-Havel-Tour photo of the National Museum is CC0, see `public/images/ZDROJE.md`. The two dropped versions are in commit `f2a5ab0`. On the evening stage `data-held="photo"` or `"ticket"` on `.stage-pin` drives everything that answers the mouse, and `photoAside` in `useScrollStory` keeps the picked tour while the mouse heads for the photo. Winter photos: `WINTER` and `CHRISTMAS_TREE` in `Buehne.tsx` (Pexels, see `ZDROJE.md`), dates from `src/config/season.ts`; look at the other season with `?saison=sommer`.
