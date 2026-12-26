/**
 * Unfolded iPhone Duo in landscape (890×626): the open-book layout.
 * Same query as the `duo:` variant in tailwind.config.js — keep them in sync.
 */
export const DUO_QUERY = '(min-width: 760px) and (max-width: 899px) and (min-height: 460px) and (max-height: 700px)';

/** "Prager Burg – Stadtführung Prag auf Deutsch" → ["Prager Burg", " – Stadtführung …"], so the Duo can show the short name. */
export function splitTourTitle(title: string): [string, string] {
  const at = title.search(/\s[–—]\s/);
  return at < 0 ? [title, ''] : [title.slice(0, at), title.slice(at)];
}
