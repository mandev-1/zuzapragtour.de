---
closed: 2026-12-25T22:13:19Z
agent: claude
---
# pragkenner -- mamce jsem zmenil instagram na tenhle handle, tak mi to oprav vsud

Šlo o to, že mamince se změnil instagramový handle a měl se opravit všude na webu. Na webu je ve zdrojácích opravený na **@pragkenner**, ale změna není commitnutá ani nasazená. Potom přišel požadavek na úpravu jiné aplikace (Moje investice), který zůstal nedokončený.

### Co se udělalo
- Handle a odkaz jsou opravené v patičce, ve společném nastavení webu (odkud je berou strukturovaná data) a v textu pro AI vyhledávače. K tomu přibyla poznámka ke změně.
- Kontrola typů prošla a starý handle už ve zdrojácích webu není. Build se nespouštěl a funkčnost nového profilu se neověřovala.
- U Mojí investice se jen našel projekt (`~/Documents/ChatGPT/MojeInvestice`) a začalo se zkoumat rozložení stránky s akciemi. Úpravy v konverzaci nejsou.

### Rozhodnutí
- Staré návrhy a dubnový build si starý handle ponechaly.

### Zbývá
- Rozhodnout o commitu a pushi do větve `zuzapragtour.de`, čímž se změna nasadí. Na otázku nepřišla odpověď.
- Moje investice: rozdělit stránku na akcie vlevo a vpravo sloupec s AI chatem (případně ještě s něčím dalším) s vlastním nezávislým scrollem. Relace skončila u dotazu uživateli, odpověď v ní není.
