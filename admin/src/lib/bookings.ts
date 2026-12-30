// Client model + helpers for semi-automated bookings ("Rezervace") and 1-click
// post-tour review requests ("Rate my tour"). Storage uses the local dev mock
// endpoint when available, otherwise persists in localStorage cleanly.

export type BookingStatus =
  | 'poptano'
  | 'potvrzeno'
  | 'probehlo'
  | 'recenze_vyzadana'
  | 'zruseno';

export type BookingSource = 'formular' | 'whatsapp' | 'email' | 'telefon';

export interface Booking {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  tourTitle: string;
  tourSlug?: string;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:MM
  people: number;
  lang: 'de' | 'en';
  source: BookingSource;
  status: BookingStatus;
  notes: string;
  createdAt: string;
  reviewRequestedAt?: string;
}

export const STATUS_META: Record<BookingStatus, { label: string; bg: string; fg: string; dot: string }> = {
  poptano: { label: 'Poptáno', bg: 'var(--pending)', fg: 'var(--warn)', dot: '#C99242' },
  potvrzeno: { label: 'Potvrzeno', bg: 'var(--wine-tint)', fg: 'var(--link)', dot: 'var(--link)' },
  probehlo: { label: 'Proběhlo', bg: 'var(--success-soft)', fg: 'var(--success-text)', dot: 'var(--success)' },
  recenze_vyzadana: { label: 'Recenze vyžádána', bg: 'light-dark(#EEF0F7,var(--violet-soft))', fg: 'var(--violet)', dot: 'light-dark(#66579C,var(--violet))' },
  zruseno: { label: 'Zrušeno', bg: 'var(--neutral)', fg: 'var(--caption)', dot: '#9CA3AF' },
};

export const SOURCE_META: Record<BookingSource, { label: string; icon: string; color: string }> = {
  formular: { label: 'Formulář', icon: 'edit_note', color: 'var(--link)' },
  whatsapp: { label: 'WhatsApp', icon: 'chat', color: 'var(--success)' },
  email: { label: 'E-mail', icon: 'mail', color: 'var(--violet)' },
  telefon: { label: 'Telefon', icon: 'call', color: 'var(--warn)' },
};

export const REVIEW_TARGETS = [
  { key: 'funnel', label: 'Rozcestník /bewerten', url: 'https://zuzapragtour.de/bewerten' },
  { key: 'google', label: 'Google recenze', url: 'https://g.page/r/zuzapragtour/review' },
  { key: 'tripadvisor', label: 'TripAdvisor', url: 'https://www.tripadvisor.de' },
] as const;

export type ReviewTargetKey = (typeof REVIEW_TARGETS)[number]['key'];

const STORAGE_KEY = 'zpt_admin_bookings_v1';

export function buildReviewMessage(b: Booking, targetUrl: string): { subject: string; body: string } {
  const first = b.guestName.trim().split(/\s+/)[0] || '';
  if (b.lang === 'en') {
    return {
      subject: `Thank you for your Prague walk (${b.tourTitle})`,
      body: [
        first ? `Dear ${first},` : 'Hello,',
        '',
        `Thank you so much for joining me for "${b.tourTitle}" in Prague! I truly hope you enjoyed our time together and took home some wonderful memories.`,
        '',
        'If you have one minute to spare, a short review would mean the world to me and helps other travelers find my private tours:',
        targetUrl,
        '',
        'Wishing you safe travels and all the best,',
        'Zuzana · Zuza Prague Tours',
      ].join('\n'),
    };
  }
  return {
    subject: `Vielen Dank für unsere Stadtführung in Prag`,
    body: [
      first ? `Liebe(r) ${first},` : 'Guten Tag,',
      '',
      `herzlichen Dank für unsere gemeinsame Tour „${b.tourTitle}“ in Prag! Es war mir eine große Freude, Ihnen meine Stadt zu zeigen.`,
      '',
      'Falls Sie eine kurze Minute Zeit haben, freue ich mich sehr über eine kleine Bewertung — das hilft anderen Gästen enorm weiter:',
      targetUrl,
      '',
      'Alles Gute und vielleicht bis bald wieder in Prag,',
      'Zuzana · Zuza Prague Tours',
    ].join('\n'),
  };
}

export function cleanPhoneForWa(phone: string): string {
  return (phone || '').replace(/[^\d]/g, '');
}

export function todayIso(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function formatDateCz(ymd: string): string {
  if (!ymd || ymd.length < 10) return ymd || '–';
  const [y, m, d] = ymd.split('-').map(Number);
  return `${d}. ${m}. ${y}`;
}

export function loadLocalBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalBookings(list: Booking[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore storage quota errors */
  }
}

/** Loads bookings from dev mock API if available, otherwise localStorage. */
export async function fetchBookings(): Promise<{ items: Booking[]; storage: 'api' | 'local' }> {
  try {
    const r = await fetch('/.netlify/functions/bookings', { credentials: 'same-origin' });
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    if (r.ok && ct.includes('json')) {
      const data = await r.json();
      if (Array.isArray(data.bookings)) {
        const local = loadLocalBookings();
        return { items: local.length ? local : data.bookings, storage: 'api' };
      }
    }
  } catch {
    /* fall through to local */
  }
  return { items: loadLocalBookings(), storage: 'local' };
}

export function exportBookingsCsv(items: Booking[]) {
  const head = ['Datum', 'Čas', 'Host', 'Počet osob', 'Jazyk', 'Prohlídka', 'Zdroj', 'Stav', 'E-mail', 'Telefon', 'Recenze vyžádána', 'Poznámka'];
  const rows = items.map((b) => [
    b.date,
    b.time,
    b.guestName,
    b.people,
    b.lang.toUpperCase(),
    b.tourTitle,
    SOURCE_META[b.source].label,
    STATUS_META[b.status].label,
    b.email,
    b.phone,
    b.reviewRequestedAt || '',
    b.notes,
  ]);
  const esc = (x: unknown) => {
    const s = String(x ?? '');
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  );
  const el = document.createElement('a');
  el.href = url;
  el.download = `zuzapragtour-rezervace-${todayIso()}.csv`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
