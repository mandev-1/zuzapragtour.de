// Whose turn an enquiry is, which ones need attention and which tours collide.
// Shared by the UI (src/lib/leads.ts) and Karla's API (lib/api.mjs).
const CLOSED = ['completed', 'declined', 'cancelled'];
/** Days without any change after which an enquiry without a follow-up date counts as forgotten. */
export const STALE_DAYS = { us: 2, client: 7 };
/** Tours take 2 to 4 hours; an unknown length is checked as the longest. */
export const ASSUMED_MINUTES = 240;

export const today = (now = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(now);
export const isClosed = (l) => !!l.duplicateOf || CLOSED.includes(l.status);

/**
 * 'us' | 'client' | null (nobody has to act). An explicit waitingOn wins. "Contacted"
 * alone does not say whose turn it is, so it counts as ours until someone decides.
 */
export function turn(l) {
  if (isClosed(l)) return null;
  if (l.waitingOn) return l.waitingOn;
  if (l.status === 'confirmed') return null;
  return ['awaiting_client', 'quote_sent'].includes(l.status) ? 'client' : 'us';
}

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

/** Why an enquiry needs someone now, or null. { kind: 'due' | 'past' | 'stale', days } */
export function attention(l, now = new Date()) {
  if (isClosed(l)) return null;
  const t = today(now);
  if (l.nextFollowUpAt && l.nextFollowUpAt <= t) return { kind: 'due', days: daysBetween(l.nextFollowUpAt, t) };
  const tour = l.confirmedDateTime?.slice(0, 10);
  if (l.status === 'confirmed' && tour && tour < t) return { kind: 'past', days: daysBetween(tour, t) };
  const who = turn(l);
  if (!who || l.nextFollowUpAt) return null;
  const days = daysBetween(today(new Date(l.updatedAt)), t);
  return days >= STALE_DAYS[who] ? { kind: 'stale', days } : null;
}

const minutes = (local) => Date.parse(local + ':00Z') / 60000; // both in Prague time

/** 'sure' | 'maybe' | null for two tours. Unknown guide or length → 'maybe'. */
export function collision(a, b) {
  if (!a.confirmedDateTime || !b.confirmedDateTime) return null;
  const same = (x) => (x || '').trim().toLowerCase();
  if (a.guide && b.guide && same(a.guide) !== same(b.guide)) return null;
  const [s1, s2] = [minutes(a.confirmedDateTime), minutes(b.confirmedDateTime)];
  const [e1, e2] = [s1 + (a.durationMinutes || ASSUMED_MINUTES), s2 + (b.durationMinutes || ASSUMED_MINUTES)];
  if (s1 >= e2 || s2 >= e1) return null;
  // Known to overlap when the earlier one's length is known, or both start together.
  const first = s1 <= s2 ? a : b;
  return a.guide && b.guide && (s1 === s2 || first.durationMinutes) ? 'sure' : 'maybe';
}
