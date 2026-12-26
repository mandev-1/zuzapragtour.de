---
type: feat
scope: web
commit: nový náhled odkazu se zuzanou a karlovým mostem
---

### Odkaz na web má ve WhatsAppu náhled se Zuzanou

- **Co je jinak:** Při sdílení webu se místo tmavé fotky mostu ukáže karta se Zuzanou, Karlovým mostem a textem „Ihre Stadtführerin in Prag“. Úvodní stránka má u náhledu i nový titulek a popis.
- **Proč:** Starý náhled neukazoval, kdo provází, a text jen dvakrát opakoval totéž.
- **Co tím získáš:** Kdo dostane odkaz, hned vidí Zuzanu a ví, že nabízí soukromé prohlídky Prahy v němčině.

<!-- tech -->
`BRAND.shareImage` feeds the page metadata; `netlify/edge-functions/route-meta.json` overrides it on Netlify and was changed to match.
