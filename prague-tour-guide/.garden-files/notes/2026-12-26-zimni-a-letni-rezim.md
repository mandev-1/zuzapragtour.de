---
type: feat
scope: web
commit: přidat zimní a letní režim webu podle data
---

### Web se sám přepíná do zimy a do léta

- **Co je jinak:** Od 1. prosince do konce února padá na první obrazovce každé stránky a v mobilním menu jemný sníh a na úvodní stránce se kouří ze svařáku. Od 1. března přejde celý web do léta: místo sněhu se vznáší zlaté světlo a místo svařáku je vychlazené pivo. Pod nápojem je odkaz na článek, který se k období hodí.
- **Proč:** Web vypadal celý rok stejně, i když Praha v lednu a v červenci nabízí hostům něco úplně jiného.
- **Co tím získáš:** Stránky působí živě a aktuálně a nikdo nemusí nic přepínat. Druhé období si kdykoli prohlédneš, když za adresu přidáš `?saison=sommer` nebo `?saison=winter`, zpátky na dnešek vrátí `?saison=auto`.

<!-- tech -->
Dates in `src/config/season.ts` (visitor's clock). `SeasonLayer` is one canvas in `app/layout.tsx` and `MobileMenu.tsx`; it stops off screen and stays empty with reduced motion. `SeasonNote` is on both homepages, not in A/B variant B. The articles are German only, so the English version shows no link.
