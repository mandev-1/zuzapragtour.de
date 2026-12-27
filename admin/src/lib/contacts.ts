// Client model + helpers for "Klienti", the personal CRM. Contacts are stored by
// netlify/functions/crm.mjs (Netlify Blobs), form submissions come from
// netlify/functions/enquiries.mjs (Netlify Forms). Pasted e-mails and WhatsApp
// messages are read here in the browser; their text goes to no other service.

import { todayIso } from './bookings';

export type Stage = 'novy' | 'jednani' | 'host' | 'archiv';
export type Channel = 'formular' | 'email' | 'whatsapp' | 'telefon' | 'poznamka';
export type Source = Exclude<Channel, 'poznamka'>;

export interface ContactMessage {
  id: string;
  at: string; // ISO
  channel: Channel;
  text: string;
  ref?: string; // id of the form submission it came from
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  lang: 'de' | 'en';
  source: Source;
  stage: Stage;
  tour: string;
  note: string;
  followUp: string; // YYYY-MM-DD or ''
  messages: ContactMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  at: string;
  form: 'contact' | 'booking';
  name: string;
  email: string;
  phone: string;
  tour: string;
  date: string;
  message: string;
}

export const STAGE_META: Record<Stage, { label: string; bg: string; fg: string }> = {
  novy: { label: 'Nový', bg: '#FCF5EA', fg: '#8A5F22' },
  jednani: { label: 'Domlouvá se', bg: '#E8EEF6', fg: '#14427B' },
  host: { label: 'Host', bg: '#E5F5EF', fg: '#0F6B53' },
  archiv: { label: 'Archiv', bg: '#F3F4F6', fg: '#626771' },
};

export const CHANNEL_META: Record<Channel, { label: string; icon: string }> = {
  formular: { label: 'Formulář', icon: 'edit_note' },
  email: { label: 'E-mail', icon: 'mail' },
  whatsapp: { label: 'WhatsApp', icon: 'chat' },
  telefon: { label: 'Telefon', icon: 'call' },
  poznamka: { label: 'Poznámka', icon: 'sticky_note_2' },
};
export const SOURCES: Source[] = ['email', 'whatsapp', 'telefon', 'formular'];

export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function blankContact(): Contact {
  const now = new Date().toISOString();
  return { id: newId('k'), name: '', email: '', phone: '', lang: 'de', source: 'email', stage: 'novy', tour: '', note: '', followUp: '', messages: [], createdAt: now, updatedAt: now };
}

/* ── API ── */
async function call<T>(name: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/.netlify/functions/${name}`, { credentials: 'same-origin', ...init });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new Error(d?.error || 'Server neodpovídá.');
  return d as T;
}
const post = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const fetchContacts = () => call<{ contacts: Contact[]; dismissed: string[]; local?: boolean }>('crm');
export const fetchEnquiries = () => call<{ configured: boolean; sample?: boolean; enquiries: Enquiry[] }>('enquiries');
export const saveContact = (contact: Contact) => call<{ contact: Contact }>('crm', post({ contact }));
export const deleteContact = (id: string) => call('crm?id=' + encodeURIComponent(id), { method: 'DELETE' });
export const dismissEnquiry = (id: string) => call('crm', post({ dismiss: id }));

/* ── matching ── */
/** Last 9 digits, so +49 171…, 0049 171… and 0171… are the same number. */
export const phoneKey = (p: string) => {
  const d = (p || '').replace(/\D/g, '');
  return d.length >= 7 ? d.slice(-9) : '';
};

export function findMatch(list: Contact[], who: { email: string; phone: string }): Contact | undefined {
  const email = who.email.trim().toLowerCase();
  const phone = phoneKey(who.phone);
  return list.find((c) => (email && c.email.toLowerCase() === email) || (phone && phoneKey(c.phone) === phone));
}

/** Adds what the existing contact lacks and appends the messages; keeps everything already filled in. */
export function mergeInto(c: Contact, extra: Contact): Contact {
  return {
    ...c,
    email: c.email || extra.email,
    phone: c.phone || extra.phone,
    tour: c.tour || extra.tour,
    followUp: c.followUp || extra.followUp,
    note: [c.note, extra.note].filter(Boolean).join('\n'),
    stage: c.stage === 'archiv' ? 'novy' : c.stage,
    messages: [...c.messages, ...extra.messages],
  };
}

export function contactFromEnquiry(e: Enquiry): Contact {
  const text = [e.tour && `Prohlídka: ${e.tour}`, e.date && `Termín: ${e.date}`, e.message].filter(Boolean).join('\n');
  return {
    ...blankContact(),
    name: e.name || e.email || e.phone || 'Bez jména',
    email: e.email,
    phone: e.phone,
    lang: guessLang(e.message),
    source: 'formular',
    tour: e.tour,
    messages: [{ id: newId('m'), at: e.at, channel: 'formular', text, ref: e.id }],
  };
}

/* ── reading a pasted message ── */
export interface ParsedMessage { name: string; email: string; phone: string; lang: 'de' | 'en'; channel: 'email' | 'whatsapp' }

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONE = /(?:\+|\b00|\b0)[1-9][\d ()/.-]{6,18}\d/g;
// "[12.10.26, 14:33:05] Name: …" (phone export) or "[14:33, 12.10.2026] Name: …" (WhatsApp Web)
const WA_LINE = /^\u200e?\[?(?:\d{1,2}[./]\s?\d{1,2}[./]\s?\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}:\d{2}(?::\d{2})?,\s*\d{1,2}[./]\s?\d{1,2}[./]\s?\d{2,4})(?:\s?[AP]M)?\]?\s*(?:[-–]\s*)?([^:\n]{1,60}):\s/gim;
const FROM = /^\s*>?\s*(?:Von|From|Od)\s*:\s*(.+)$/im;
const SIGN_OFF = /^(?:mit\s+(?:freundlichen|besten|herzlichen|lieben)\s+grüßen|(?:viele|liebe|beste|herzliche|freundliche|schöne)\s+grüße|(?:mfg|lg|vg)|(?:kind|best|warm)\s+regards|regards|best wishes|many thanks|sincerely)\b[^\n]*\n+\s*([^\n]{2,60})/im;
const OWN = /zuzanamanova|zuzapragtour|zuzana manov|^zuz/i;
const OWN_PHONE = '721231933';

const looksLikeName = (s: string) => /^\p{L}[\p{L}\p{M}.,&' -]{1,58}$/u.test(s) && s.split(/\s+/).length <= 6;

export function guessLang(text: string): 'de' | 'en' {
  const count = (re: RegExp) => (text.match(re) || []).length;
  const en = count(/\b(the|and|we|you|would|please|tour|for|our|is|are)\b/gi);
  const de = count(/\b(und|wir|sie|ich|der|die|das|für|eine?|möchten|bitte|ist|führung)\b|[äöüß]/gi);
  return en > de ? 'en' : 'de';
}

export function parseMessage(raw: string): ParsedMessage {
  const text = raw.replace(/\r\n?/g, '\n').trim();
  let name = '';
  let phone = '';

  const senders = [...text.matchAll(WA_LINE)].map((m) => m[1].replace(/^~\s*/, '').trim());
  const sender = senders.find((s) => !OWN.test(s) && phoneKey(s) !== OWN_PHONE) || '';
  if (/^[+\d][\d\s()-]+$/.test(sender)) phone = sender;
  else name = sender;

  const from = text.match(FROM)?.[1] || '';
  if (!name && from && !OWN.test(from)) {
    const n = from.replace(/[<([]?(?:mailto:)?[\w.+-]+@.*$/, '').replace(/["']/g, '').trim();
    if (looksLikeName(n)) name = n;
  }
  if (!name) {
    const n = (text.match(SIGN_OFF)?.[1] || '').trim().replace(/,$/, '');
    if (looksLikeName(n) && !OWN.test(n)) name = n;
  }

  const emails = [...(OWN.test(from) ? '' : from).matchAll(EMAIL), ...text.matchAll(EMAIL)].map((m) => m[0].toLowerCase());
  const email = emails.find((e) => !OWN.test(e)) || '';
  if (!phone) {
    phone = [...text.matchAll(PHONE)].map((m) => m[0].trim())
      .find((p) => phoneKey(p) !== OWN_PHONE && !/^\d{1,2}[./-]\s?\d{1,2}[./-]/.test(p) && p.replace(/\D/g, '').length >= 9) || '';
  }
  return { name, email, phone, lang: guessLang(text), channel: senders.length ? 'whatsapp' : 'email' };
}

/* ── misc ── */
export const lastAt = (c: Contact) => c.messages.reduce((a, m) => (m.at > a ? m.at : a), '') || c.createdAt;
export const isDue = (c: Contact) => !!c.followUp && c.stage !== 'archiv' && c.followUp <= todayIso();

export function exportContactsCsv(items: Contact[]) {
  const head = ['Jméno', 'E-mail', 'Telefon', 'Jazyk', 'Stav', 'Odkud', 'Prohlídka', 'Ozvat se', 'Poznámka', 'Přidáno'];
  const rows = items.map((c) => [c.name, c.email, c.phone, c.lang.toUpperCase(), STAGE_META[c.stage].label, CHANNEL_META[c.source].label, c.tour, c.followUp, c.note, c.createdAt.slice(0, 10)]);
  const esc = (x: string) => {
    // Guests write some of these values: a leading = + - @ must not run as a formula in Excel.
    const s = /^[=@-]|^\+(?![\d ()/-]+$)/.test(x) ? "'" + x : x;
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const url = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const el = document.createElement('a');
  el.href = url;
  el.download = `zuzapragtour-klienti-${todayIso()}.csv`;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
