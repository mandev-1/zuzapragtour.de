---
type: feat
scope: analytika
commit: pridat vizualni nahled umisteni u kliku na whatsapp
---

### Vizuální náhled u každého místa v tabulce „Kde na WhatsApp klikají“

- **Co je jinak:** V tabulce „Kde na WhatsApp klikají“ přibyl na začátku každého řádku sloupec „Náhled“ s miniaturou rozložení dané stránky (mobil nebo počítač) a zeleně zvýrazněným místem, kde se tlačítko nachází. Kliknutí na náhled nebo řádek otevře zvětšený přehled s přepínačem Mobil/Počítač, čísly kliků, odkazem na živou stránku a automatickou podporou pro vlastní screenshoty (`public/assets/wa-previews/`).
- **Proč:** Samotné textové názvy oblastí („Lišta dole“, „Box pod článkem“) bez vizuální představy nepomáhají rychle pochopit, na jaké tlačítko lidé opravdu klikají.
- **Co tím získáš:** Na první pohled vidíš přesné místo každého WhatsApp kliku a jedním kliknutím si otevřeš detail nebo přímo stránku na webu.

<!-- tech -->
Added `src/components/admin/stats/WaPlacePreview.tsx` (`WaPlaceThumb` and `WaPlaceModal`) with mobile/desktop SVG wireframes per page template and automatic optional screenshot loading from `/assets/wa-previews/<kind>-<area>-<device>.jpg`. Wired into `waPlaces` in `StatsDashboard.tsx` and the table grid in `DashboardView.tsx`.
