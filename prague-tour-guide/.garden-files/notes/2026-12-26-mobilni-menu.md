---
type: feat
scope: web
commit: nabídnout v mobilním menu volání nebo WhatsApp
---

### Nové menu na mobilu a iPhonu Duo

- **Co je jinak:** Na úvodní fotce má tlačítko menu červené pozadí a tři světlé čárky. Menu otevře večerní Prahu přes celou obrazovku. Názvy stránek jsou velké a dole, kde na ně dosáhne palec, pod nimi je „Tour buchen“ a telefonní číslo. Klepnutím na číslo si host vybere hovor nebo WhatsApp. Volbu může zrušit a zůstat v menu. Na iPhonu Duo naležato vypadá jako otevřená kniha: vlevo fotka, vpravo menu. Zavírá se tlačítkem se slovem „Schließen“ a stránka, na které host právě je, je napsaná kurzívou. WhatsApp v menu už není.
- **Proč:** Dosavadní menu byl obyčejný seznam s prázdnou půlkou obrazovky a k nové úvodní stránce se nehodilo.
- **Co tím získáš:** Menu působí stejně luxusně jako úvodní fotka, dobře se čte i bez brýlí a k poptávce nebo telefonu je z něj jeden krok na každé stránce webu.

<!-- tech -->
`src/components/MobileMenu.tsx`, opened from `Header.tsx` below 1024px on every page. The header turns transparent over it. A link keeps the menu up until the pathname changes, so it fades into the new page. The split layout applies from 760px in landscape.
