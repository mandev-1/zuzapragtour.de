---
type: feat
scope: web
commit: dát úvodní citát nad Karlův most v mlze
---

### Citát na úvodní stránce teď stojí nad Karlovým mostem v mlze

- **Co je jinak:** Osobní pozvání Zuzany pod úvodní fotkou je výrazně větší a pod ním se z pozadí stránky vynořuje Karlův most v ranní mlze. Pět hvězdiček za textem zmizelo.
- **Proč:** Sekce působila prázdně a hvězdičky budily dojem, že jde o recenzi hosta.
- **Co tím získáš:** Návštěvníci hned pod úvodem uvidí atmosféru Prahy a Zuzanin citát nepřehlédnou.

<!-- tech -->
Extracted from `Home.tsx` into `HomeManifesto.tsx`. The photo is served through `ResponsivePicture`; it was added to `generate-responsive-images.cjs`.
