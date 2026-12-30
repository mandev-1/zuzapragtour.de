// Client model + helpers for "Klienti": the enquiry records (leads). Rules and
// permissions live on the server (netlify/lib/leads.mjs); what the UI hides or
// disables here is only a courtesy. Pasted e-mails and WhatsApp messages are read
// in the browser; their text is guest content, never instructions.

import { attention, collision, isClosed, turn } from '../../netlify/lib/followup.mjs';

export { ASSUMED_MINUTES, attention, collision, isClosed, turn } from '../../netlify/lib/followup.mjs';

export type Role = 'admin' | 'lead_agent';
export type Status = 'new' | 'in_review' | 'contacted' | 'awaiting_client' | 'quote_sent' | 'confirmed' | 'completed' | 'declined' | 'cancelled';
export type LeadSource = 'web' | 'email' | 'manual';
export type Lang = 'de' | 'en' | 'cs';

/** Fields that can be edited. null = not known. */
export interface LeadFields {
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  organization: string | null;
  language: Lang | null;
  preferredDateFrom: string | null; // YYYY-MM-DD, what the guest asks for
  preferredDateTo: string | null;
  confirmedDateTime: string | null; // YYYY-MM-DDTHH:MM in Prague, what was agreed
  tourType: string | null;
  groupAdults: number | null;
  groupMinors: number | null;
  groupTotal: number | null;
  requirements: string | null;
  status: Status;
  /** Whose turn it is; null = follows from the status, see turn(). */
  waitingOn: 'us' | 'client' | null;
  assignedTo: 'Martin' | 'Zuzana' | null;
  lastContactAt: string | null;
  nextFollowUpAt: string | null;
  nextAction: string | null;
  sourceReference: string | null;
  guide: string | null;
  durationMinutes: number | null;
  guideFee: number | null;
  ticketAdult: number | null; // per person
  ticketMinor: number | null;
  extraLabel: string | null;
  extraCost: number | null;
  quoteAmount: number | null; // the approved price; the calculation only suggests it
  currency: 'EUR' | 'CZK' | null;
  duplicateOf: string | null;
}

export interface LeadEvent {
  id: string;
  at: string;
  author: string;
  via?: 'api';
  type: 'created' | 'note' | 'change';
  text?: string;
  fields?: Record<string, [unknown, unknown]>;
}

/** A row of the list: everything but the message, requirements and timeline. */
export interface LeadSummary extends Omit<LeadFields, 'requirements'> {
  id: string;
  source: LeadSource;
  externalId: string | null;
  receivedAt: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  timezone: string;
}
export interface Lead extends LeadSummary {
  requirements: string | null;
  message: string | null;
  events: LeadEvent[];
}
export type NewLead = Partial<LeadFields> & { source: LeadSource; externalId?: string; message?: string | null; receivedAt?: string };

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

export const STATUS_META: Record<Status, { label: string; bg: string; fg: string }> = {
  new: { label: 'Nová', bg: 'var(--pending)', fg: 'light-dark(#8A5F22,var(--warn))' },
  in_review: { label: 'Řešíme', bg: 'var(--pending)', fg: 'light-dark(#8A5F22,var(--warn))' },
  contacted: { label: 'Kontaktováno', bg: 'var(--wine-tint)', fg: 'var(--link)' },
  awaiting_client: { label: 'Čeká na klienta', bg: 'var(--wine-tint)', fg: 'var(--link)' },
  quote_sent: { label: 'Nabídka odeslaná', bg: 'var(--wine-tint)', fg: 'var(--link)' },
  confirmed: { label: 'Potvrzená', bg: 'var(--success-soft)', fg: 'var(--success-text)' },
  completed: { label: 'Dokončená', bg: 'var(--neutral)', fg: 'var(--secondary)' },
  declined: { label: 'Odmítnutá', bg: 'var(--neutral)', fg: 'var(--secondary)' },
  cancelled: { label: 'Zrušená', bg: 'var(--neutral)', fg: 'var(--secondary)' },
};
export const STATUSES = Object.keys(STATUS_META) as Status[];
/** Statuses the agent may neither set nor leave. */
export const ADMIN_STATUSES: Status[] = ['confirmed', 'completed'];

export const SOURCE_LABEL: Record<LeadSource, string> = { web: 'Formulář na webu', email: 'E-mail', manual: 'Ručně (telefon, WhatsApp)' };
export const LANG_LABEL: Record<Lang, string> = { de: 'Němčina', en: 'Angličtina', cs: 'Čeština' };
export const AUTHOR = (a: string, via?: string) => (a === 'admin' ? 'Správce' : a === 'karla-agent' ? 'Karla' : a) + (via === 'api' ? ' přes API' : '');
export const FIELD_LABEL: Record<keyof LeadFields, string> = {
  contactName: 'Jméno', contactEmail: 'E-mail', contactPhone: 'Telefon', organization: 'Organizace', language: 'Jazyk',
  preferredDateFrom: 'Požadovaný termín od', preferredDateTo: 'Požadovaný termín do', confirmedDateTime: 'Potvrzený termín', tourType: 'Prohlídka',
  groupAdults: 'Dospělí', groupMinors: 'Děti a mladiství', groupTotal: 'Osob celkem', requirements: 'Požadavky',
  status: 'Stav', assignedTo: 'Řeší', lastContactAt: 'Poslední kontakt', nextFollowUpAt: 'Ozvat se', nextAction: 'Další krok',
  waitingOn: 'Kdo je na řadě', guide: 'Průvodce', durationMinutes: 'Délka',
  guideFee: 'Průvodce, cena celkem', ticketAdult: 'Vstup, dospělý', ticketMinor: 'Vstup, dítě', extraLabel: 'Další náklady, popis', extraCost: 'Další náklady, částka',
  sourceReference: 'Odkaz na zprávu', quoteAmount: 'Cena pro klienta', currency: 'Měna', duplicateOf: 'Duplicita',
};

/* ── API ── */
export class ApiError extends Error {
  constructor(message: string, public status: number, public data: any) { super(message); }
}
async function call<T>(name: string, method = 'GET', body?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/.netlify/functions/${name}`, {
      method, credentials: 'same-origin',
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch { throw new ApiError('Není spojení se serverem.', 0, null); }
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new ApiError(r.status === 401 ? 'Přihlášení vypršelo. Přihlas se znovu.' : d?.error || 'Server neodpovídá.', r.status, d);
  return d as T;
}
const one = (id: string) => 'leads?id=' + encodeURIComponent(id);

export const fetchLeads = () => call<{ leads: LeadSummary[]; handled: string[]; local?: boolean }>('leads');
export const fetchLead = (id: string) => call<{ lead: Lead }>(one(id));
export const fetchEnquiries = () => call<{ configured: boolean; sample?: boolean; enquiries: Enquiry[] }>('enquiries');
export const createLead = (lead: NewLead) => call<{ lead: Lead; created: boolean }>('leads', 'POST', { lead });
export const patchLead = (id: string, version: number, changes: Partial<LeadFields>, reason: string) => call<{ lead: Lead }>(one(id), 'PATCH', { version, changes, reason });
export const addNote = (id: string, note: string) => call<{ lead: Lead }>(one(id), 'POST', { note });
export const deleteLead = (id: string) => call(one(id), 'DELETE');
export const dismissEnquiry = (id: string) => call('leads', 'POST', { dismiss: id });
export const exportLeads = () => call<{ csv: string }>('leads?export=csv');

export interface Account { username: string; role: Role; active: boolean; createdAt: string; updatedAt: string; token: { createdAt: string; expiresAt: string } | null }
export const fetchAccount = () => call<{ account: Account | null }>('accounts');
export const saveAccount = (change: { password: string } | { active: boolean } | { token: 'create' | 'revoke' }) => call<{ account: Account; token?: string }>('accounts', 'POST', change);

/* ── reading the records ── */
/** Last 9 digits, so +49 171…, 0049 171… and 0171… are the same number. */
export const phoneKey = (p: string | null | undefined) => {
  const d = (p || '').replace(/\D/g, '');
  return d.length >= 7 ? d.slice(-9) : '';
};
type Who = { contactEmail?: string | null; contactPhone?: string | null };
export function findSame<T extends Who & { id: string; duplicateOf: string | null }>(list: T[], who: Who, exceptId = ''): T[] {
  const email = (who.contactEmail || '').trim().toLowerCase();
  const phone = phoneKey(who.contactPhone || '');
  return list.filter((l) => l.id !== exceptId && !l.duplicateOf && ((email && l.contactEmail === email) || (phone && phoneKey(l.contactPhone) === phone)));
}

/** Short reason why someone has to look at it now, or ''. */
export function attentionText(l: LeadSummary): string {
  const a = attention(l);
  if (!a) return '';
  const days = `${a.days} ${a.days === 1 ? 'den' : a.days < 5 ? 'dny' : 'dní'}`;
  if (a.kind === 'due') return a.days === 0 ? 'Ozvat se dnes' : `Ozvat se, ${days} po termínu`;
  return a.kind === 'past' ? 'Po prohlídce, označ jako dokončenou' : `Bez pohybu ${days}`;
}
export const TURN_LABEL = { us: 'Čeká na nás', client: 'Čeká na klienta' };
export const leadName = (l: Pick<LeadSummary, 'contactName' | 'contactEmail' | 'contactPhone'>) => l.contactName || l.contactEmail || l.contactPhone || 'Bez jména';

export type ViewKey = 'all' | 'us' | 'client' | 'attention' | 'new' | 'confirmed' | 'closed';
/** The first three are always visible, the rest sits behind the filter button. */
export const VIEWS: { key: ViewKey; label: string; test: (l: LeadSummary) => boolean }[] = [
  { key: 'all', label: 'Vše', test: () => true },
  { key: 'us', label: 'Na nás', test: (l) => turn(l) === 'us' },
  { key: 'client', label: 'Na klienta', test: (l) => turn(l) === 'client' },
  { key: 'attention', label: 'Zapomenuté a po termínu', test: (l) => !!attention(l) },
  { key: 'new', label: 'Nové', test: (l) => !l.duplicateOf && l.status === 'new' },
  { key: 'confirmed', label: 'Potvrzené', test: (l) => !l.duplicateOf && l.status === 'confirmed' },
  { key: 'closed', label: 'Uzavřené', test: isClosed },
];

/** Confirmed tours overlapping this one. */
export const collisions = (list: LeadSummary[], l: Partial<LeadFields>, exceptId = '') => list
  .filter((x) => x.id !== exceptId && !x.duplicateOf && x.status === 'confirmed')
  .map((lead) => ({ lead, kind: collision({ confirmedDateTime: l.confirmedDateTime, guide: l.guide, durationMinutes: l.durationMinutes }, lead) }))
  .filter((x) => x.kind);

/** Groups already confirmed on a day this enquiry asks for (or has agreed). */
export function termConflicts(list: LeadSummary[], l: Partial<LeadFields>, exceptId = ''): LeadSummary[] {
  const from = l.confirmedDateTime?.slice(0, 10) || l.preferredDateFrom;
  const to = l.confirmedDateTime?.slice(0, 10) || l.preferredDateTo || from;
  if (!from || !to) return [];
  return list.filter((x) => x.id !== exceptId && !x.duplicateOf && x.status === 'confirmed' && x.confirmedDateTime && x.confirmedDateTime.slice(0, 10) >= from && x.confirmedDateTime.slice(0, 10) <= to);
}

/** Contradictions a person has to check. Nothing is corrected automatically. */
export function doubts(l: Partial<LeadFields> & { message?: string | null }): string[] {
  const out: string[] = [];
  if (l.preferredDateFrom && l.message) {
    const years = [...new Set([...l.message.matchAll(/\b(20[2-4]\d)\b/g)].map((m) => m[1]))];
    const own = [l.preferredDateFrom.slice(0, 4), (l.preferredDateTo || l.preferredDateFrom).slice(0, 4)];
    const other = years.filter((y) => !own.includes(y));
    if (other.length) out.push(`Požadovaný termín je v roce ${own[0]}, ve zprávě je ${other.join(' a ')}. Ověř rok u hosta.`);
  }
  const { groupAdults: a, groupMinors: m, groupTotal: t } = l;
  if (t != null && ((a != null && m != null && a + m !== t) || (a ?? 0) + (m ?? 0) > t)) out.push('Počet dospělých a dětí nesedí s celkovým počtem osob.');
  return out;
}

export function missing(l: Partial<LeadFields>): string[] {
  return [
    !l.contactName && 'jméno', !l.contactEmail && !l.contactPhone && 'kontakt',
    !l.preferredDateFrom && !l.confirmedDateTime && 'termín', l.groupTotal == null && 'počet osob', !l.tourType && 'prohlídka',
  ].filter(Boolean) as string[];
}

/** The form's date is free text ("Mitte Mai"): only a full date becomes one. */
export function exactDate(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})\.\s?(\d{1,2})\.\s?(20\d{2})$/);
  const ymd = m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : s.trim();
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(ymd)) return null;
  const d = new Date(ymd + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === ymd ? ymd : null;
}

export function leadFromEnquiry(e: Enquiry): NewLead {
  return {
    source: 'web', externalId: e.id, receivedAt: e.at,
    contactName: e.name || null, contactEmail: /^\S+@\S+$/.test(e.email) ? e.email : null, contactPhone: e.phone || null,
    language: guessLang(e.message), tourType: e.tour || null, preferredDateFrom: exactDate(e.date),
    message: [e.date && `Termín podle formuláře: ${e.date}`, e.message].filter(Boolean).join('\n\n') || null,
    sourceReference: `Netlify Forms ${e.form} ${e.id}`,
  };
}

/* ── reading a pasted message ── */
export interface ParsedMessage { name: string; email: string; phone: string; lang: Lang | null; channel: 'email' | 'whatsapp' }

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONE = /(?:\+|\b00|\b0)[1-9][\d ()/.-]{6,18}\d/g;
// "[12.10.26, 14:33:05] Name: …" (phone export) or "[14:33, 12.10.2026] Name: …" (WhatsApp Web)
const WA_LINE = /^\u200e?\[?(?:\d{1,2}[./]\s?\d{1,2}[./]\s?\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}:\d{2}(?::\d{2})?,\s*\d{1,2}[./]\s?\d{1,2}[./]\s?\d{2,4})(?:\s?[AP]M)?\]?\s*(?:[-–]\s*)?([^:\n]{1,60}):\s/gim;
const FROM = /^\s*>?\s*(?:Von|From|Od)\s*:\s*(.+)$/im;
const SIGN_OFF = /^(?:mit\s+(?:freundlichen|besten|herzlichen|lieben)\s+grüßen|(?:viele|liebe|beste|herzliche|freundliche|schöne)\s+grüße|(?:mfg|lg|vg)|(?:kind|best|warm)\s+regards|regards|best wishes|many thanks|sincerely)\b[^\n]*\n+\s*([^\n]{2,60})/im;
const OWN = /zuzanamanova|zuzapragtour|zuzana manov|^zuz/i;
const OWN_PHONE = '721231933';

const looksLikeName = (s: string) => /^\p{L}[\p{L}\p{M}.,&' -]{1,58}$/u.test(s) && s.split(/\s+/).length <= 6;

/** null when the text says nothing about its language. */
export function guessLang(text: string): Lang | null {
  const count = (re: RegExp) => (text.match(re) || []).length;
  const en = count(/\b(the|and|we|you|would|please|tour|for|our|is|are)\b/gi);
  const de = count(/\b(und|wir|sie|ich|der|die|das|für|eine?|möchten|bitte|ist|führung)\b|[äöüß]/gi);
  return en === de ? null : en > de ? 'en' : 'de';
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
