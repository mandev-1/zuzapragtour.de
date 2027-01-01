/**
 * The website's two moods, in Prague time (dates in src/plan/plan.ts):
 *   winter  snow and mulled wine
 *   summer  golden light and a cold beer
 */
import { isOn } from '../plan';

export type Season = 'winter' | 'summer';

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
  return isOn('winter') ? 'winter' : 'summer';
}
