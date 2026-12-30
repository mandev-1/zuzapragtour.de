# Blog ZuzaPragTour očima hosta

28. 12. 2026 · [Zpět do SSoT](SSoT.md#journal-review-2026-12-28) · Rozbor současného stavu a návrh priorit

**Blog bych zachoval. S dalším redesignem bych počkal.** Nejlepší důvod číst Zuzanu je ten samý, proč si ji objednat. Umí si představit konkrétního hosta a poradit mu, jak si zařídit den v Praze. V článku o dopravě řeší pár ve věku 67 a 63 let už u automatu na letišti. Takovou ukázku její práce bych dal na úvod.

Rozpačitý dojem podle mě vzniká ve chvíli, kdy se mění očekávání čtenáře. Titulní fotografie slibuje osobní dopisy z Prahy. Hned po ní přijdou tři texty o výběru průvodce. Když se čtenář konečně dostane k pěti oblíbeným kavárnám, pátou se dozví až po kontaktu se Zuzanou. **Nejdřív bych hostovi pomohl vyřešit jednu věc. Pak bych mu nabídl, že mu Zuzana pomůže i se zbytkem dne.**

## Co vidí čtenář

| 1. První dojem · silný | 2. Výběr průvodce · příliš brzy | 3. Praktické čtení · dobře se vybírá |
|---|---|---|
| ![Večerní Praha s podpisem Zuzany a doporučeným článkem](blog-2026-12-28/01-uvod.webp) | ![Vínový blok se třemi články o výběru průvodce](blog-2026-12-28/02-pruvodce.webp) | ![Trhy, doprava od 65 let a kavárny na kartách článků](blog-2026-12-28/03-clanky.webp) |
| Silueta města, věta v první osobě a odkaz na autorku dávají blogu tvář. | Návštěvník, který si chce naplánovat výlet, prochází i nabídkou pro firemní skupinu. | Otázka o občance i konkrétní věk cestujících hned vysvětlují, komu text pomůže. |

Na tabletu **820 × 1180 px** má úvod výšku 1 012 px a vínový blok dalších 913 px. Rubriky začínají na stránce v y = 2 102 px, hledání v 2 166 px a první karta v 2 250 px. To jsou pozice od horního okraje stránky. Už nahoře lze otevřít připnuté pražské legendy, chybí ale stejně přímá cesta k vlastnímu tématu.

**Nejmenší zásah k vyzkoušení** je přidat vedle doporučeného čtení odkaz „Alle 45 Artikel entdecken“ s počtem z dat. Po aktivaci má být nadpis výpisu vidět pod hlavičkou a má na něj přejít i fokus. Pokud to nestačí, posunul bych celý blok o výběru průvodce pod první výběr článků. Zachoval bych H1 „Ihr Prag-Tourguide zum Lesen“, fotografii, odkaz na prohlídky i všech 45 odkazů bez stránkování. Cíl „Prag Tourguide“ je v [zadání webu](SSoT.md#3-public-site-prague-tour-guide). Vliv pořadí sekcí na pozice ve vyhledávání tu změřený není.

## Kde se cesta zadrhne

| Krok | Co jsem ověřil | Co bych změnil |
|---|---|---|
| **4. Najít kavárnu · matoucí** | [Restaurants + Kaffee](blog-2026-12-28/05-kava.webp) vrátí nulu. Po přepnutí na [Alle](blog-2026-12-28/06-kavarny.webp) se stejným dotazem vidím kavárny a Visitor Pass. V Restaurants jsou svařák, léto, podzim a gastronomie. | Přejmenovat rubriku na „Essen & Trinken“, zařadit kavárny a svařák, roční období přesunout do „Prag erleben“. Při nule nabídnout „In allen Rubriken suchen“ a zachovat dotaz. |
| **5. Přečíst si tipy · nesplněný slib** | [Pět oblíbených adres](blog-2026-12-28/08-tip.webp) obsahuje čtyři názvy a podmínku pro získání pátého. Karta uvádí 8 minut na přibližně 283 slov včetně nabídky. | Dodat pátý podnik, nebo slíbit čtyři. U každého dát jednu radu, kterou host rovnou použije. Třeba v kolik přijít a na kterou procházku kavárna navazuje. Odhad čtení sjednotit s výpočtem webu. |
| **6. Poptat kavárenskou trasu · téma se ztratí** | [Café-Route anfragen](blog-2026-12-28/09-nabidka.webp) vede na `/book#contact-title`. V [nabídce formuláře](blog-2026-12-28/10-formular.webp) není kavárenská trasa, žádná volba není označená a pole `tour` je prázdné. | Předvolit individuální prohlídku a viditelně přenést „Kaffeehaus-Pause“ jako upravitelný zájem. Host má hned poznat, že je na správném místě. |
| **7. Poptat Hrad · nesoulad formuláře** | Pod [dvěma nabídkami na konci článku](blog-2026-12-28/11-hrad.webp) jsou tři akce. Po „Burgtour buchen“ se [Hrad neoznačí](blog-2026-12-28/12-hrad-formular.webp). Skryté pole přitom obsahuje „Prager Burg Tour“. | Ponechat jednu nabídku „Private Burgführung anfragen“. Předávat stálý identifikátor `castle`, staré názvy převést při načtení. Volba na obrazovce, odesílaná hodnota a statistika mají označovat stejnou prohlídku. |
| **8. Pokračovat ve čtení · rušivé** | [Mezi kartami a archivem](blog-2026-12-28/13-archiv.webp) je 252 px vysoká nabídka reklamního prostoru. Na [článku o jízdném](blog-2026-12-28/16-pass.webp) překrývá doporučení na Václava Havla část odstavce. | Skrýt vlastní reklamní blok, dokud pro něj není obsah. Doporučení přesunout pod text a vybírat je podle další otázky hosta. Po článku o Hradu dává smysl pěší cesta přes Malou Stranu. |

**Ovládání a čitelnost.** Na tabletu má hlavní text kavárenského článku 20 px, rubriky mají výšku 44 px a při ovládání klávesnicí je vidět obrys. Počet výsledků má `aria-live`, tlačítka mají `aria-pressed`. Na [šířce 390 px](blog-2026-12-28/19-filtry.webp) jsou v řadě vidět jen první tři celé volby a okraj další. Posuvník je skrytý. Při pěti volbách bych vyzkoušel zalomení na dva řádky. Zavření doporučení na Havla má anglický popisek „Close“ a plochu 24 × 24 px. Pokud panel zůstane, zvětšit plochu a použít „Schließen“.

## Co bych opravil jako první

### 1. Důvěryhodnost čísel a nabídek

**Visitor Pass.** Dva opačné názory mohou být užitečné, když oba autoři výpočtu vycházejí ze stejných údajů. V [dubnové tabulce](blog-2026-12-28/18-tabulka.webp) stojí karta pro dospělého na 72 hodin 3 300 Kč. [Závěrečný příklad](blog-2026-12-28/17-vypocet.webp) tvrdí, že člověk utratil víc. Uvedených 500 + 400 + 300 + 330 + 400 je **1 930 Kč, tedy o 1 370 Kč méně**. Jde o výpočet ze samotného článku. Ani delší devítipoložkový program ve stejném textu při uvedených cenách hranici nepřekročí.

**Doprava.** Článek o jízdném posílá čtenáře přes „Weiterlesen“ přímo k opačné radě. [Prosincová tabulka pro věk 60–64](blog-2026-12-28/15-jizdne.webp) uvádí, že zlevněná 72hodinová jízdenka neexistuje. [Květnový článek](blog-2026-12-28/16-pass.webp) tvrdí, že návštěvníci nad 60 zaplatí 170 Kč. Před opravou ověřit aktuální tarif u dopravce, oddělit 60–64 a 65+ a uvést datum kontroly. V obou textech o Passu bych na stejném programu ukázal, kdy se karta vyplatí a kdy se vyplatí jednotlivé vstupy. Zkontrolovat i anglické verze.

**Cena, benefit a dostupnost.** [Trhy](../prague-tour-guide/content/journal/weihnachtsmarkt-prag-bis-6-januar.json), [svařák](../prague-tour-guide/content/journal/svarak-winterabend-altstaedter-ring.json), [Josefov](../prague-tour-guide/content/journal/josefov-juedisches-viertel-winter.json) i [kavárny](../prague-tour-guide/content/journal/prager-kaffeehaeuser-geheimtipps.json) zmiňují 220–250 € za dvě hodiny a různé výhody pod heslem JOURNAL. [SSoT §1](SSoT.md#1-the-business) počítá s cenou na dotaz. Trhy i svařák navíc slibují volný 3. leden bez roku. Se Zuzanou potvrdit, které nabídky platí a pro koho. Dostupnost vyjmout ze stálého textu nebo ji automaticky ukončit k určitému datu.

### 2. Jedna srozumitelná cesta od rady k poptávce

U **31 z 32 odkazů s parametrem `tour` ve 27 článcích** neodpovídá název žádné skutečné volbě. Odkazy otevřou formulář. Uživatel však nevidí výběr a bez ruční změny by se úspěšná poptávka ve statistice přiřadila k „(ohne Tour)“. Prosté odkazy bez parametru jako u kaváren do tohoto počtu nevstupují. **21 článků** má současně vlastní `.blog-cta-box` i automatickou nabídku ze šablony.

Jako vzor bych vzal [článek o dopravě od 65 let](../prague-tour-guide/content/journal/prag-kostenlos-fahren-ab-65.json). Dává rychlou odpověď, popíše přestup, ukáže výjimky a odkáže na zdroje. Otázkou „Wie viel möchten Sie zu Fuß gehen?“ pak přirozeně nabídne procházku podle tempa hosta. Stejný princip bych přenesl do kaváren. Například „Möchten Sie auf Ihrem Spaziergang eine Kaffeehauspause einlegen? Ich plane den Weg so, dass wir dafür Zeit haben.“ Stačí jedno tlačítko a možnost napsat e-mail.

### 3. Výběr článků a údržba archivu

- **Rubriky.** V německém výpisu je 17 praktických rad, 10 historických textů, 4 články v Restaurants a 14 v Prag erleben. Jen 5 ze 13 textů CMS používá přímo některou ze čtyř rubrik. U zbytku a starších článků rozhodují slova v titulku, štítcích a upoutávce. Vyhledávání prochází stejná pole. Doplnit ruční zařazení a sjednotit rubriku na kartě a v článku. U MHD se dnes „Praktischer Rat“ mění na „Reiseplanung“.
- **Osobní zkušenost.** Čtyři prosincové ilustrace eviduje [seznam zdrojů](../prague-tour-guide/public/images/ZDROJE.md#L153-L156) jako generované pomocí AI. Tam, kde má snímek pomoci najít skutečné místo, bych dal přednost vlastní fotce s poznávacím detailem. U tramvaje tak funguje číslo linky. Náladové ilustrace bych označil jako ilustrace.
- **Další četba.** U 34 textů mimo šablonu v2 se vybírají první tři další články podle data. U staršího textu tak nyní často následují trhy, MHD a kavárny. Začal bych ručním propojením témat doprava a Pass, Hrad a Malá Strana, zimní procházka a kavárny.
- **Vyhledávače.** Katalog má 45 článků na 71 adresách. U 26 dvojic se metadata řídí adresou a obsah začíná německy bez ohledu na adresu. Při migraci zachovat přesměrování podle [postupu v SSoT](SSoT.md#6-how-tos). Článek „November 2025“ má v datech `noindex`, ale detail značku nepřebírá a sitemap ho obsahuje. Rozhodnout, zda ho aktualizovat, nebo skutečně vyřadit z indexace. Skutečné pozice ani stav v Googlu z kódu určit nelze.

## Jak ověřit přínos

1. **Před vydáním** projít na 390 a 820 px hledání „Kaffee“, výběr kavárenské trasy a Hrad. Očekávaný výsledek je viditelný článek, jednoznačná výzva a správná předvolba ve formuláři. Vyzkoušet i ovládání klávesnicí.
2. **Po vydání** oddělit návštěvy začínající na `/blog` od těch, které začínají přímo článkem. U první skupiny sledovat podíl návštěv, které otevřou článek. U druhé sledovat přechody k prohlídce, kliknutí na e-mail, otevření formuláře a odeslané poptávky zvlášť. Uvádět počty i podíly. Kliknutí na e-mail nepotvrzuje odeslání zprávy.
3. **Při porovnání** držet stejný způsob měření a oddělit vánoční provoz. Kód hlásí nejméně 25 % i při nulovém posunu a 100 % od dosažení 95 % těla. Hloubka posunu sama nedokládá přečtení. Obnovení stránky zakládá novou návštěvu.

### Podklady a hranice závěrů

Kontrola proběhla v lokálním Gui na tabletu 820 × 1180 px. Doplňkové snímky pokryly úvod na šířkách 390 a 1440 px a výpis i čtení na 390 px. V náhledu jsem prošel kavárny, Hrad, MHD 65+ a oba texty o Passu. Počty vycházejí ze všech 45 německých záznamů po sloučení zdrojů, nikoli z ručního přečtení všech textů. Kontrola zahrnovala vnitřní shodu údajů. Neověřoval jsem aktuální externí ceníky, kalendář Zuzany, produkční návštěvnost, čtečku obrazovky ani doručení formuláře. Nic jsem neodeslal. Jde o doporučení, web zůstal beze změny.

| Co lze přezkoumat | Zdroj v projektu |
|---|---|
| Katalog a výpis | [Sloučení článků](../prague-tour-guide/src/utils/blogData.ts#L939-L947) · [rubriky a hledání](../prague-tour-guide/src/components/Blog.tsx#L90-L133) · [rozložení](../prague-tour-guide/src/styles/journal-index.css) |
| Ceny v článcích | [Tabulka](../prague-tour-guide/src/utils/blogTranslations.ts#L2614) · [závěrečný součet](../prague-tour-guide/src/utils/blogTranslations.ts#L2680) · [jízdné](../prague-tour-guide/src/utils/blogTranslations.ts#L4432) |
| Nabídky a formulář | [Závěr článku](../prague-tour-guide/src/screens/BlogPostPage.tsx#L208-L235) · [načtení parametru](../prague-tour-guide/src/screens/BookPage.tsx#L9-L10) · [porovnání voleb](../prague-tour-guide/src/components/Contact.tsx#L345-L360) · [statistika](../prague-tour-guide/src/components/Contact.tsx#L138) |
| Metadata a měření | [Detail článku](../prague-tour-guide/app/blog/%5Bslug%5D/page.tsx) · [jazyk](../prague-tour-guide/src/context/LanguageContext.tsx#L26-L44) · [sitemap](../prague-tour-guide/app/sitemap.ts#L32-L50) · [hloubka čtení](../prague-tour-guide/src/components/AnalyticsTracker.tsx#L23-L48) |
