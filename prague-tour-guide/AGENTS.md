# Pokyny pro coding agenty

<!-- dependency-garden:start v3 -->
## Poznámky ke změnám

Ke každé změně v projektu napiš nebo uprav poznámku v `.garden-files/notes/`. Jak, popisuje `.garden-files/README.md`: přečti si ho, než začneš. Ve zkratce:

- Jedna poznámka = jedna změna tak, jak ji uvidí uživatel. Než založíš novou, podívej se, jestli už ke stejné věci nějaká není, a uprav ji. To platí i pro opravu něčeho, co ještě nevyšlo.
- Když poznámku upravuješ, přepiš v hlavičce `type` a `commit` podle téhle úpravy (třeba `type: fix`): z hlavičky vzniká zpráva příštího commitu.
- Když změna vychází z handoffu s obrázky (`.handoffs/`), přidej do těla poznámky řádek `![popisek](.handoffs/…/obrazek.png)` s nejvýstižnějším obrázkem. Vydání ho přenese do patch notes a changelog ho ukáže.
- Verzi ani patch notes kvůli tomu neupravuj, to udělá vydání.
- Poznámku dopiš dřív, než práci předáš.

Tenhle blok spravuje Dependency Garden a při aktualizaci ho přepíše.
<!-- dependency-garden:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
