/**
 * The website's two moods, by the visitor's calendar (the site is a static
 * export, so a build date would go stale):
 *   winter  1 December – end of February: snow and mulled wine
 *   summer  1 March – 30 November: golden light and a cold beer
 */
export type Season = 'winter' | 'summer';

export const seasonOf = (date: Date): Season => (date.getMonth() === 11 || date.getMonth() <= 1 ? 'winter' : 'summer');

/** Santa hat: 1 December – 5 January. It comes off on Three Kings' Day, 6 January. */
export const isChristmas = (date: Date) => date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() < 6);

/**
 * Up to and including 6 January 2027 every guest gets the winter versions of the
 * homepage (owner's wish, 2026-12-28): `abHero` and `abTours` show `b` and count
 * nothing. After that both A/B tests carry on by themselves.
 */
const WINTER_ONLY_UNTIL = new Date(2027, 0, 7);
export const winterOnly = () => new Date() < WINTER_ONLY_UNTIL;
/** The same for <head>: picks the winter hero before the first paint, so the standard one never flashes. */
export const WINTER_ONLY_SCRIPT =
  "if(new Date()<new Date(2027,0,7)&&!/[?&]abHero=/.test(location.search))document.documentElement.dataset.abHero='b'";

const KEY = 'zpt.season';

/**
 * Today's season. To look at the other one, open any page with `?saison=sommer`
 * or `?saison=winter`; it lasts for that browser tab, `?saison=auto` ends it.
 */
export function currentSeason(): Season {
  try {
    const asked = new URLSearchParams(window.location.search).get('saison');
    if (asked) sessionStorage.setItem(KEY, asked);
    const forced = sessionStorage.getItem(KEY);
    if (forced === 'winter') return 'winter';
    if (forced === 'sommer') return 'summer';
  } catch { /* storage blocked */ }
  return seasonOf(new Date());
}
