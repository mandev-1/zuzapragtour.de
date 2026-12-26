/** Keep the version in sync with the Netlify request guards. No visitor ID in this cookie. */
export type Decision = 'yes' | 'no';
const COOKIE = 'zpt_consent';
const OPT_OUT = 'zpt_notrack';
export const SETTINGS = 'zpt:cookie-settings';
export const CONSENT_CHANGED = 'zpt:consent-change';

export function cookie(name: string) {
  try {
    return document.cookie.split(/;\s*/).find(entry => entry.startsWith(name + '='))?.slice(name.length + 1);
  } catch { return undefined; }
}

export function setCookie(name: string, value: string, days: number) {
  try {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${value}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${secure}`;
  } catch { /* No persistent storage, no tracking. */ }
}

export function decision(): Decision | null {
  if (typeof window === 'undefined') return null;
  try {
    if (localStorage.getItem(OPT_OUT) === '1') return 'no';
  } catch { /* The preference cookie can still be available. */ }
  const value = cookie(COOKIE);
  return value === 'v1.yes' ? 'yes' : value === 'v1.no' ? 'no' : null;
}

export function mayMeasure() {
  return decision() === 'yes' && !navigator.webdriver;
}

export function clearStatistics() {
  for (const key of ['zpt_ab_tours', 'zpt_ab_tours_qa', 'zpt_ab_home', 'zpt_ab_home_qa']) {
    if (cookie(key) !== undefined) setCookie(key, '', 0);
  }
  try { sessionStorage.removeItem('zpt_visit'); } catch {}
  try {
    for (const key of ['zpt_ab_tours_seen', 'zpt_ab_home_seen', 'zpt.promo.havel.clicked', 'zpt.promo.havel.lastShown']) {
      localStorage.removeItem(key);
    }
  } catch {}
  delete document.documentElement.dataset.abTours;
  delete document.documentElement.dataset.abToursQa;
}

export function remember(value: Decision) {
  setCookie(COOKIE, 'v1.' + value, 180);
  try { localStorage.removeItem(OPT_OUT); } catch {}
  if (value === 'no' || !mayMeasure()) clearStatistics();
  window.dispatchEvent(new Event(CONSENT_CHANGED));
  // Other open tabs must discard their own sessionStorage and in-memory visit.
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel(CONSENT_CHANGED);
    channel.postMessage('refresh');
    channel.close();
  }
}

/** A link may switch measurement off or reopen the question, never grant permission. */
export function applyTrackingLink() {
  const flag = new URLSearchParams(location.search).get('track');
  if (flag === 'off') remember('no');
  if (flag === 'on' && decision() === 'no') {
    try { localStorage.removeItem(OPT_OUT); } catch {}
    setCookie(COOKIE, '', 0);
  }
}
