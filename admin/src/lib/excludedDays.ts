const STORAGE_KEY = 'zpt_excluded_days_v1';

/** Local YYYY-MM-DD key matching a Prague calendar day Date from statsData. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadExcludedDays(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)));
  } catch {
    return new Set();
  }
}

export function saveExcludedDays(days: Set<string>): void {
  try {
    if (days.size === 0) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(days).sort()));
  } catch {
    /* ignore storage quota / privacy mode */
  }
}
