---
type: style
scope: web
commit: výrazné tlačítko na sezónní článek
---

### Web se sám přepíná do zimy a do léta

- **Co je jinak:** Od 1. prosince do konce února na úvodní stránce tiše padá pár vloček a kouří se ze svařáku. Od 1. března přejde celý web do léta: na první obrazovce každé stránky a v mobilním menu se vznáší zlaté světlo a místo svařáku je vychlazené pivo. Pod nápojem je výrazné tlačítko na článek, který se k období hodí, třeba „Elf Erlebnisse für den Winter“.
- **Proč:** Web vypadal celý rok stejně, i když Praha v lednu a v červenci nabízí hostům něco úplně jiného.
- **Co tím získáš:** Stránky působí živě a aktuálně a nikdo nemusí nic přepínat. Druhé období si kdykoli prohlédneš, když za adresu přidáš `?saison=sommer` nebo `?saison=winter`, zpátky na dnešek vrátí `?saison=auto`.

<!-- tech -->
Dates in `src/config/season.ts` (visitor's clock). `SeasonLayer` is one canvas in `app/layout.tsx` (prop `snow`, drawn on `/` only) and `MobileMenu.tsx` (summer light only); it stops off screen and stays empty with reduced motion. `SeasonNote` is on both homepages. The articles are German only, so the English version shows no link.
