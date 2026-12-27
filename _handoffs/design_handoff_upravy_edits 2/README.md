# Handoff: Úpravy (Dependency edits) page

## Overview

The **Úpravy** page lets the developer pick dependencies in one project, review the target version of each, inspect the change in `package.json`, and write the change after an explicit warning. It is the one page of Dependency Garden with a light theme (white cards on the paper background).

The target codebase is the native macOS SwiftUI app in the repo at `unnamed_project/`. The page you implement is `unnamed_project/Sources/DependencyGarden/EditsPage.swift`. That file already has most of the behaviour. This handoff adds the layout decisions, values, and sample data from the approved design.

## About the Design Files

The files in `design/` are **design references created in HTML**: a clickable prototype showing intended look and behaviour. They are not production code to copy. The task is to **recreate this design in the existing SwiftUI app** (`EditsPage.swift`, `App.swift`), using the app's existing helpers (`green`, `secondaryText`, `badge(...)`, `checkbox(...)`, `ManifestEditor`, `GardenStore`) and its patterns.

Open `design/Dependency Garden App.dc.html` in a browser to see the prototype. It is a Design Component: keep `support.js` next to it.

## Fidelity

**High-fidelity.** Colours, type sizes, spacing and states are final. Use them as written. Where the approved screenshots and the Swift source disagree, see "Known differences" below.

## Screens / Views

### 1. Úpravy — project picker (no project selected)
Shown when the page is Úpravy and the project filter is "Všechny".
- **Purpose**: choose which project to edit.
- **Layout**: heading block at top (`Úpravy`, serif 34pt, green; subtitle 12pt secondary: "Úpravy mění package.json jednoho projektu. Vyber projekt:"). Below, a grid of cards: `minmax(200px, 1fr)` columns, 12pt gap.
- **Card**: 14pt padding, 1pt border `#e2e6dc`, radius 10, white background. Contents left-aligned: folder icon (16pt, green), package/project name (14pt semibold, `#1d1f1a`), path (mono 11pt, secondary, wraps), note (11pt secondary).
- **Enabled card**: project that has edit data (FAWE). Cursor pointer. Click → opens that project's edit view.
- **Disabled card**: all other projects in the sample. Opacity 0.55, note "Bez ukázkových dat", not clickable. In the real app, every project is enabled.

### 2. Úpravy — project edit view (FAWE)
- **Purpose**: select packages, review target versions, write to `package.json`.

**Header row** (inside the page, not the window header)
- Left: `FAWE` heading, Georgia 38pt, line-height 1, green. Below: folder icon + `~/Documents/GitHub/FAWE` (mono 12pt, secondary) + pill `↗ package.json` (mono 12pt, `#1d1f1a`, background `rgba(0,0,0,.05)`, radius 6, padding 3/8). Nowrap.
- Right (gap 12): search field 300×34, radius 8, 1pt border `rgba(0,0,0,.1)`, padding 0/12, 13pt, placeholder "Hledat balíček…", trailing `⌘K` (mono 11pt). Then button "Otevřít ve VS Code" (height 38, padding 0/14, 13pt, radius 8, border `rgba(0,0,0,.1)`, white). Then ⋮ button 38×38, radius 8, same border, 16pt.

**Title block** (below header, gap 4)
- `Úpravy závislostí` 16pt semibold `#1d1f1a`.
- `Vyberte balíčky, které chcete aktualizovat v package.json.` 13pt secondary.

**Filter chips** (row, gap 8)
- Four pill chips: `Vše`, `Aktualizace`, `Bezpečnost`, `V pořádku`. Each shows its count (11pt, opacity .85). Height 36, padding 0/16, radius 999, 13pt, nowrap, `flex-shrink: 0`.
- Active: background `#365940`, text white, weight 600, border `#365940`. Inactive: white, text `#1d1f1a`, weight 500, border `#d3d6cc`.
- Right side (after auto spacer): `Typ ▾`, `Stav ▾`, `Reset`. Each height 36, padding 0/14, radius 8, border `rgba(0,0,0,.1)`, white, 13pt, nowrap. (See "Known differences": these are visual in the prototype.)

**Table card** (flex 1, white, border `#e2e6dc`, radius 10, overflow hidden)
- **Header row**: height 40, padding 0/16, grid columns `24px | minmax(160px,1.6fr) | minmax(64px,1fr) | minmax(64px,1fr) | minmax(64px,1fr) | minmax(112px,1.1fr) | 20px`, gap 10. Text 12pt, colour `rgba(28,31,26,.85)`. Columns: select-all checkbox, `Balíček`, `Aktuální`, `Navrženo`, `Nejnovější`, `Stav`, (empty).
- **Select-all checkbox** (16×16, `accent-color #365940`): checked when every visible editable row is selected. Disabled when no visible row can be edited. Toggles all visible editable rows.
- **Body**: height 272, `overflow: auto`. Rows are 40 high, same column grid, border-top `#eef1ea`.
- **Row**:
  - Checkbox 16×16, `accent-color #365940`. Disabled for transitive and up-to-date rows.
  - Name: 14pt semibold `#1d1f1a`, left aligned, nowrap, overflow hidden.
  - Aktuální: mono 13pt (declared range, or `—` for transitive).
  - Navrženo: mono 13pt (target version).
  - Nejnovější: mono 13pt, secondary colour.
  - Stav: badge (see Components). Then a `›` chevron (16pt, secondary, opacity 1 only on the detail row).
  - Row background: selected = `rgba(54,89,64,.07)`; detail row = `rgba(0,0,0,.03)`; else transparent.
- Name column must stay wide enough for `@nuxt/nitro-server` (about 136px at 14pt). The 160px minimum covers it.

**Detail panel** (width 320, height 314, border `#e2e6dc`, radius 10, white, padding 18, gap 18, `overflow: auto`)
- Top row: name (20pt semibold) + type (13pt secondary, e.g. "Tranzitivní závislost") on the left; status badge on the right.
- Versions row (gap 14, mono values 17pt): `Aktuální` (label 13pt secondary, sans) → `Navrženo` | `Nejnovější`. An arrow `→` between the first two, and a 1pt vertical divider `#e2e6dc` before `Nejnovější`.
- Tabs: `Změny`, `Changelog`, `Bezpečnost`, `Detaily`. Gap 14, 13pt, padding 9/0. Active: green text, 600, 2pt green underline. Inactive: secondary text. The tab row has a bottom border `#e2e6dc`.
- **Změny** tab (gap 12):
  - If not editable: info box (padding 14, radius 10, background `#f3f4ef`): title "Tento balíček se v package.json nemění" (13pt semibold); note (secondary, 12pt, line-height 1.5). Notes: transitive → "Tranzitivní závislost: v package.json není. Aktualizuj balíček, který ji přináší."; current → "Verze je aktuální. Není co měnit."
  - If editable: diff block (mono 12pt, line-height 1.7, border `#e2e6dc`, radius 10). Lines: `{`, `  "dependencies": {`, `- "<name>": "<old>",` (red row bg `#f8e5e3`, text `#b33329`), `+ "<name>": "^<new>",` (green row bg `#e4efe6`, text `#2e7338`), `  }`, `}`.
  - Always: `Kde je nainstalovaná:` + newline + `node_modules/<name>` (mono 11pt, secondary).
  - If major: amber box (padding 12, radius 10, `#fbf1e4`, text `#5a3a12`): "Major verze" (600) / "Může obsahovat zpětně nekompatibilní změny. Doporučujeme projít changelog."
  - If vulnerable: red box (padding 14, radius 10, `#f8e5e1`, text `#a63b2e`): "Bezpečnostní nález" (600) / "Pro <installed> je známo 1 nález. Opravené verze: <fix>."
- **Changelog** tab: secondary 12pt "Vydání mezi <old> a <new> se načtou z npm při kontrole."
- **Bezpečnost** tab: 12pt, the security sentence.
- **Detaily** tab: rows (12pt, label secondary left, mono value right): Deklarace, Nainstalováno, Umístění (`node_modules/<name>`).

**Action bar** (pinned to the bottom of the page section, not inside the scroll area)
- Full width of the content column. Height 80, `box-sizing: border-box`, padding 0/26, gap 14, white background, `border-top: 1px solid #e2e6dc`, `flex-shrink: 0`, vertical centre.
- Left: two lines. `N balíčky vybrány` / `Žádný balíček nevybrán` (13pt semibold), and `Upraveno v package.json: N změn` (11pt secondary). Czech plurals: 1 změna / 2–4 změny / 0 or 5+ změn. Same rule for balíček(y).
- Spacer.
- `Zapsat změny do package.json`: height 44, padding 0/16, radius 8, 1.5pt border `#1d1f1a`, white, 13pt medium, pencil icon. Opens the confirm dialog.
- `Reinstalovat závislosti`: 12pt, colour `#a9b8ab`. Disabled (phase 2).
- Two disabled checkboxes, 11pt, colour `#a9b8ab`: `Smazat node_modules`, `Smazat package-lock.json` (phase 2).
- `▷ Provést vybrané akce`: height 44, padding 0/18, radius 8, background `#365940` (disabled `#a9b8ab`), white, 14pt semibold. Opens the confirm dialog.
- Both write buttons are disabled when no row is selected.

**Confirm dialog** (already in the prototype, `eConfirm`)
- Title "Zápis do projektu"; text "Zápis do package.json změní N deklarací. Záloha se uloží a půjde vrátit. package-lock.json a node_modules zůstanou beze změny; spusť npm install."; buttons Zrušit / "Zapsat do package.json".

**Success banner** (shown after a write, above the chips): padding 12/14, radius 10, background `rgba(54,89,64,.1)`, green text 12pt medium. Text: "Zapsáno do package.json. Záloha je uložená. package-lock.json a node_modules jsou beze změny; spusť npm install." Button "Vrátit" (outlined, radius 7).

### 3. Window chrome (around the page)
- Window: 1200×800, radius 12, border `#d3d6cc`, paper background `#f7f7f0`, 13pt system font.
- Sidebar: 185 wide, background `#e8efe3`, right border `rgba(0,0,0,.1)`, padding 15, gap 18. Brand mark (sprout icon, green) with `dependency` (13pt) / `garden` (Georgia italic 22pt). Nav items: Projekty, Mapa závislostí, Historie vydání, Bezpečnost, Úpravy (active: `rgba(54,89,64,.12)` background, green, 600). Then `PROJEKTY` label (11pt, letter-spacing 1.5). Then `Všechny` and the project list (FAWE, shelf-bookmarks, spolek-obroda, zuzapragtour-admin, zuzapragtour-de). Names wrap to two lines. `+ Přidat projekt` button and a serif tagline at the bottom.
- Header (46 high, border-bottom `rgba(0,0,0,.08)`, nowrap): `Workspace › Úpravy › FAWE`, 11pt.
- Footer (30 high): hidden on the Úpravy page (the action bar replaces it).

## Interactions & Behaviour

- **Default state** on open: Úpravy page, project FAWE, tab "Změny", detail row `@nuxt/nitro-server`, no rows selected.
- **Chips**: filter the rows by group. Counts are per group, not affected by the search.
- **Search**: filters rows by package name (case-insensitive). The prototype shares the search string with the map page.
- **Row checkbox**: toggles selection of an editable row. Any change clears the success banner.
- **Select-all**: toggles all visible editable rows. Checked state = every visible editable row selected.
- **Row click** (name button): sets the detail row and switches the tab to "Změny".
- **Tabs**: switch the detail panel content only.
- **Reset**: clears the group filter, the selection and the success banner.
- **Write**: "Zapsat změny…" / "Provést vybrané akce" → confirm dialog → "Zapsat do package.json" → success banner. The prototype does not write any file.
- **Undo** ("Vrátit") clears the success banner in the prototype. In the app it restores the backup.
- **Project picker**: clicking an enabled card selects that project. The sidebar `Všechny` button returns to the picker.
- **Hover/focus**: plain buttons, use `contentShape` so the whole row is clickable (existing app rule). Keyboard focus and VoiceOver labels are required for new controls. Labels used in the prototype: "Vybrat <name>", "Vybrat všechny", "Další možnosti", "Zobrazit vybrané změny".
- **Transitive rows**: shown in the table with a disabled checkbox and an explanatory note. They are not selectable.

## State Management

- `page`: `projects | dependencies | history | security | edits`.
- `proj`: selected project name or null (null shows the picker on Úpravy).
- `eg`: chip group `all | update | security | current`.
- `eSel`: map of row id → selected (only editable rows can be true).
- `eDetail`: row id shown in the detail panel.
- `eTab`: `changes | changelog | security | details`.
- `eApplied`: success banner visible.
- `eConfirm`: confirm dialog visible.
- `q`: search text (shared with the map page).

Derived: `eN` (count of selected editable rows), `canEdit(row) = !transitive && cat !== 'current'`, the filtered row list, the select-all state.

In the app these live in `EditsPage` (`@State`) and `GardenStore`. The selection and target-version state are already there (`selection`, `targets`, `styles`). The write path is `store.writeManifest(...)` with `pending = .write(changes)` and the confirm alert in `EditsPage.swift`.

## Design Tokens

**Colours**
- Green (brand, primary): `#365940` (app: `green` = rgb(0.21, 0.35, 0.25))
- Paper (window background): `#f7f7f0`
- Ink: `#1d1f1a` (app: rgb(0.11, 0.12, 0.10))
- Secondary text: `#5b6357` (app: `secondaryText`)
- Sidebar: `#e8efe3` (app: rgb(0.91, 0.94, 0.89))
- Edge / borders: `#e2e6dc` (cards), `#d3d6cc` (chip and window), `rgba(0,0,0,.1)` (app: `edge`)
- Row line: `#eef1ea`
- Selected row: `rgba(54,89,64,.07)`; detail row: `rgba(0,0,0,.03)`
- Badge vulnerable: text `#b33a2b`, fill `#fae1db` (app: rgb 0.70/0.22/0.17, 0.98/0.88/0.86)
- Badge major: text `#a8611a`, fill `#fdebd4` (app: rgb 0.66/0.38/0.10, 0.99/0.92/0.83)
- Badge current: text `#5b6357`, fill `rgba(0,0,0,.055)`
- Removed / error text: `#b33329` (diff), `#a63b2e` (security)
- Added text: `#2e7338` (diff), `#e4efe6` bg
- Info box: `#f3f4ef`; major box: `#fbf1e4` / `#5a3a12`; security box: `#f8e5e1`
- Disabled green: `#a9b8ab`

**Type** (system font stack `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif`; mono `ui-monospace, Menlo, monospace`; serif Georgia)
- Page title 38pt serif (edits), 34pt serif (picker, other pages)
- Section title 16pt semibold; detail name 20pt semibold
- Table names 14pt semibold; table cells 12–13pt; header 12pt
- Body 12–13pt; captions 11pt; badges 12pt medium

**Spacing**: page padding 22; section padding 26 horizontal (action bar); gaps 8 / 12 / 14 / 16 / 18.

**Radius**: cards 10; chips 999; buttons 8; badges 999; inner boxes 10; pill chip 6.

**Shadows**: none in the edits page except the prototype's sticky action bar (`0 4px 14px rgba(0,0,0,.08)`), which is replaced by the pinned bar and has no shadow in the final version.

## Assets

- Icons: the app uses SF Symbols (`folder`, `arrow.up.right`, `chevron.down`, `chevron.right`, `checkmark.circle.fill`, `exclamationmark.triangle.fill`, `shield`, `pencil`, `play`, `shippingbox`, `arrow.up.forward.square`, `ellipsis`, `doc.on.doc`, `magnifyingglass`, `xmark`, `info.circle`, `sidebar.left`, `square.3.layers.3d`, `square.grid.2x2`, `clock.arrow.circlepath`, `camera.macro`). The prototype draws approximations. Use SF Symbols in SwiftUI.
- Brand mark: the prototype shows a sprout. The app source uses `camera.macro`. See "Known differences".
- No raster images. The three screenshots in `screenshots/` are references.

## Sample data (prototype only)

| Package | Kind | Installed (`cur`) | Target | Latest | Badge | Editable |
|---|---|---|---|---|---|---|
| @nuxt/nitro-server | Tranzitivní | — | 4.6.2 | 4.6.2 | vulnerable | no |
| node-forge | Tranzitivní | — | 1.4.0 | 1.4.0 | vulnerable | no |
| nuxt | Produkční | ^4.4.2 | 4.6.2 | 4.6.2 | vulnerable | yes |
| uuid | Tranzitivní | — | 8.3.2 | 14.0.3 | vulnerable | no |
| pdfjs-dist | Produkční | ^4.10.38 | 6.4.299 | 6.4.299 | major | yes |
| typescript | Vývojový | ^5.9.3 | 7.0.2 | 7.0.2 | major | yes |
| exceljs | Produkční | ^4.4.0 | 4.4.0 | 4.4.0 | current | no |
| dayjs, clsx, zustand, date-fns | Produkční | ^… | same | same | current | no |
| nanoid | Vývojový | ^5.0.9 | 5.0.9 | 5.0.9 | current | no |

The first six rows match the approved screenshot. The last five current rows are invented to reach the chip counts (Vše 12, Aktualizace 2, Bezpečnost 4, V pořádku 6). Replace them with real data.

## Known differences between the prototype and the Swift app

1. **Row height.** The prototype uses 40pt rows and a 40pt header (the user asked for a compact table). `EditsPage.swift` uses 56pt rows and a 52pt header. Decide the final density with the owner.
2. **Typ column.** The app shows `Typ` when the table is at least 820pt wide. The prototype never shows it (the approved screenshot has no `Typ`).
3. **Transitive rows.** The app hides transitive packages unless they have a finding or the Typ filter is set to Tranzitivní. The prototype always lists them.
4. **Badges.** The app has Major, Minor, Patch, Zranitelný, Zastaralé, Neověřeno and V pořádku. The prototype shows only Major, Zranitelný and V pořádku.
5. **Static controls in the prototype.** `Typ ▾`, `Stav ▾`, the copy icon, `Otevřít ve VS Code` and `⋮` do nothing in the prototype. In the app they are real menus and actions (`filterMenu`, `copy(planText)`, `NSWorkspace.open`, `projectMenu`). Keep the app behaviour.
6. **Phase 2 controls** (reinstall, delete node_modules, delete package-lock.json) are disabled in both. Keep them disabled.
7. **Plan popover.** The app's round chevron beside the summary opens a plan popover. The prototype has no such chevron.
8. **Brand mark.** Prototype: sprout (from the approved screenshot). App: `camera.macro`. Pick one.
9. **Security counts.** The sidebar `Bezpečnost` badge and the chip count both use the four vulnerable rows of this sample. The Bezpečnost page still uses its own generated sample, so its count can differ. In the app they all come from `GardenStore`.
10. **Write.** The prototype does not write. The app uses `ManifestEditor` with the warning, backup, and fingerprint check described in `SSOT.md` §4.

## Files

- `design/Dependency Garden App.dc.html` — the full prototype (all pages; open it at the Úpravy page: default state). Requires `design/support.js` in the same folder.
- `design/support.js` — Design Component runtime (do not edit).
- `screenshots/reference-target-layout.png` — approved target layout (the user's last reference).
- `screenshots/reference-app-0.0.15-build.png` — the current 0.0.15 build of the app, for comparison.
- `screenshots/current-design-dc.png` — the prototype as of this handoff.

Source of truth in the repo (`unnamed_project/`):
- `Sources/DependencyGarden/EditsPage.swift` — the Úpravy page (implement here).
- `Sources/DependencyGarden/ManifestEdit.swift` — `ManifestEditor`, `ManifestChange`, `RangeStyle`, `ManifestBackups`.
- `Sources/DependencyGarden/App.swift` — window, sidebar, header, palette (`green`, `secondaryText`, …), `HeaderSearchField`.
- `Sources/DependencyGarden/Store.swift` — `GardenStore` (`writeManifest`, `restoreManifest`, `catalog`).
- `SSOT.md` §4 (write rules and warning) and §7 (design rules for the Úpravy page).
- Tests: `Tests/DependencyGardenTests/ManifestEditTests.swift`, `PreviewTests.swift` (render checks with `GARDEN_RENDER=1`).

## Acceptance checklist

- [ ] Picker grid on Úpravy with "Všechny"; enabled card for FAWE only in the sample.
- [ ] Header, title, search (⌘K), chips with counts, Typ/Stav/Reset.
- [ ] Table columns, select-all, checkboxes disabled for transitive and current rows.
- [ ] Name column shows `@nuxt/nitro-server` in full.
- [ ] Detail panel: versions row, tabs, Změny content per state (not editable / editable / major / vulnerable).
- [ ] Action bar pinned at the bottom, counts with correct Czech plurals, both write buttons disabled at zero selection.
- [ ] Confirm dialog and success banner.
- [ ] Phase 2 controls disabled.
- [ ] Known differences decided (see above).
