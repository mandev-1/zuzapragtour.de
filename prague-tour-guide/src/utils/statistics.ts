/**
 * Who is counted by our own statistics: everyone except guests who switched them
 * off. Measuring stores nothing on the device; only that refusal is remembered.
 */
const OPT_OUT = 'zpt_notrack';

export function optedOut(): boolean {
  try {
    return localStorage.getItem(OPT_OUT) === '1';
  } catch {
    return true; // storage blocked: a refusal could not be remembered, so don't count
  }
}

export function setOptOut(off: boolean): void {
  try {
    if (off) localStorage.setItem(OPT_OUT, '1');
    else localStorage.removeItem(OPT_OUT);
  } catch { /* stays off, see optedOut */ }
}

export function mayMeasure(): boolean {
  return !navigator.webdriver && !optedOut();
}

/**
 * Runs once per page load, before anything is counted. `?track=off` switches the
 * statistics off in this browser. Also removes what the site stored until
 * 2026-12-26 (consent answer, A/B cookies, visit ID); a "no" given in the old
 * consent window stays a no. The clean-up can go after June 2027.
 */
export function prepareStatistics(): void {
  const cookies = document.cookie;
  if (/(?:^|;\s*)zpt_consent=v1\.no(?:;|$)/.test(cookies)) setOptOut(true);
  if (new URLSearchParams(window.location.search).get('track') === 'off') setOptOut(true);
  for (const name of ['zpt_consent', 'zpt_ab_tours', 'zpt_ab_tours_qa', 'zpt_ab_home', 'zpt_ab_home_qa']) {
    if (cookies.includes(`${name}=`)) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
  }
  try {
    sessionStorage.removeItem('zpt_visit');
    for (const key of ['zpt_ab_tours_seen', 'zpt_ab_home_seen', 'zpt.promo.havel.clicked', 'zpt.promo.havel.lastShown']) {
      localStorage.removeItem(key);
    }
  } catch { /* storage blocked: nothing to remove */ }
}
