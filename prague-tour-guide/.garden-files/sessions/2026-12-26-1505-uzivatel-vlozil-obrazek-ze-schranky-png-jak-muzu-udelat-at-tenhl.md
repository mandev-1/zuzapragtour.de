---
closed: 2026-12-26T14:05:24Z
agent: codex
---
# (uživatel vložil obrázek ze schránky.png) jak muzu udelat at tenhle odkaz vypada

Uživatel chtěl, aby odkaz na zuzapragtour.de vypadal ve WhatsAppu lépe. Ukázalo se, že nový náhled už web má nasazený jako výchozí a u čisté domény se zřejmě zobrazuje starý z cache WhatsAppu, takže se nic neměnilo.

### Co se udělalo
- Codex vysvětlil, že náhled řídí Open Graph (grafika 1200 × 630 px) a že barvu bubliny a rozložení zprávy určuje WhatsApp.
- Ověřil, že `https://zuzapragtour.de/` i `/?v=2` vracejí stejný obrázek a titulek.
- Uživatel potvrdil, že odkaz s `?v=2` funguje.

### Rozhodnutí
- Přesměrování na `?v=2` se nenasazovalo, protože by obnovení uloženého náhledu nezaručilo.
- Než WhatsApp náhled hlavní domény aktualizuje, lze sdílet `https://zuzapragtour.de/?v=2`. Uživatel vysvětlení přijal.

### Zbývá
- Neověřilo se, zda už WhatsApp u čisté domény ukazuje nový náhled, ani kdy se tak stane.
- Codex nabídl grafiku bližší vzorovému příkladu (ilustrace Zuzany, kreslené panorama Prahy, výraznější typografie). Uživatel na to nereagoval.
