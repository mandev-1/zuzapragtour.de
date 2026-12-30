---
type: fix
scope: web
commit: odstranit mezeru před patičkou na mobilní úvodní stránce
---

### Úvodní stránka na mobilu začíná večerní Prahou přes celou obrazovku

- **Co je jinak:** Na závěrečnou fotku s poptávkou přímo navazují odkazy v patičce. Na iPhonu i iPhonu Duo stránku otevírá velká večerní fotka s nadpisem a jedním výrazným tlačítkem. Na fotce s výhledem na Pražský hrad svítí pouliční lampa zlatě s jemným červeným nádechem po okrajích. Tmavý přechod sleduje polohu nadpisu, takže text zůstává čitelný i se zobrazenými lištami prohlížeče. Pod ní je klidná světlá část: tour jako velké fotky s délkou a tlačítkem „Tour ansehen“, citát nad Karlovým mostem v mlze, Zuzana, hodnocení, závěrečná výzva s Karlovým mostem ve vínovém tónu jako na počítači a dole název přes celou šířku. Hodnocení jsou skutečné citáty hostů z TripAdvisoru a TourHQ (i na počítači a na stránce o Karlově mostě). Na mobilu klepnutí na hodnocení otevře profil na TripAdvisoru nebo TourHQ. Hlavička je nad fotkou průhledná a potom se změní v plovoucí panel. Písmo i tlačítka jsou větší. Počítačová verze zůstává. Na rozloženém iPhonu Duo jsou prohlídky v jedné řadě, ve které se listuje prstem nebo šipkami. Vybraná karta je velká, ostrá a má plné tlačítko, ostatní ustoupí a klepnutím se vyberou. Vpravo nahoře je vidět, kolikátá ze šesti to je.
- **Proč:** Dosavadní mobilní podoba byla jen v pořádku a na náročné hosty z Německa, Rakouska a Švýcarska nepůsobila dost luxusně.
- **Co tím získáš:** Návštěvníci na telefonu dostanou stejně silný první dojem jako na počítači a k poptávce nebo telefonu se dostanou odkudkoli na stránce.

<!-- tech -->
`src/components/home-mobile/HomeMobile.tsx` + `parts.tsx`, header and footer rules in `src/styles/home-mobile.css`. Shown below 900px; `Home.tsx` is now desktop only. `HomeHeroPicture` keeps the desktop hero from loading on phones. `generate-responsive-images.cjs` encodes AVIF with ffmpeg (`libsvtav1`, CRF 32, even dimensions), because `sips` files could render blank in Chrome.
