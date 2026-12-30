// Quote calculation and the German e-mail draft for one enquiry. Nothing is sent
// and nothing is made up: what is missing stays a [placeholder] and is listed.
import type { LeadFields } from './leads';

export type QuoteInput = Pick<LeadFields, 'guideFee' | 'ticketAdult' | 'ticketMinor' | 'extraLabel' | 'extraCost' | 'groupAdults' | 'groupMinors' | 'currency'>;
export interface QuoteLine { key: 'guide' | 'adults' | 'minors' | 'extra'; count: number | null; unit: number; sum: number }

const cents = (n: number) => Math.round(n * 100);
export const money = (n: number, currency: string | null, locale = 'cs-CZ') =>
  (currency ? new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }) : new Intl.NumberFormat(locale)).format(n);

/** total is null while nothing is entered or a head count is missing. */
export function calculate(l: QuoteInput): { lines: QuoteLine[]; total: number | null; lacks: string[] } {
  const lines: QuoteLine[] = [];
  const lacks: string[] = [];
  const tickets = (key: 'adults' | 'minors', price: number | null, count: number | null, name: string) => {
    if (price == null || count === 0) return;
    if (count == null) { lacks.push(name); return; }
    lines.push({ key, count, unit: price, sum: (cents(price) * count) / 100 });
  };
  if (l.guideFee != null) lines.push({ key: 'guide', count: null, unit: l.guideFee, sum: l.guideFee });
  tickets('adults', l.ticketAdult, l.groupAdults, 'počet dospělých');
  tickets('minors', l.ticketMinor, l.groupMinors, 'počet dětí');
  if (l.extraCost != null) lines.push({ key: 'extra', count: null, unit: l.extraCost, sum: l.extraCost });
  return { lines, lacks, total: lines.length && !lacks.length ? lines.reduce((s, x) => s + cents(x.sum), 0) / 100 : null };
}

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const parts = (ymd: string) => ymd.split('-').map(Number);
const dayDe = (ymd: string) => { const [y, m, d] = parts(ymd); return `${d}. ${MONTHS[m - 1]} ${y}`; };
function rangeDe(from: string, to: string | null): string {
  if (!to || to === from) return dayDe(from);
  const [y1, m1, d1] = parts(from);
  const [y2, m2] = parts(to);
  return `${d1}.${y1 !== y2 ? ` ${MONTHS[m1 - 1]} ${y1}` : m1 !== m2 ? ` ${MONTHS[m1 - 1]}` : ''} bis ${dayDe(to)}`;
}
const lengthDe = (min: number) => (min < 60 ? `${min} Minuten` : min === 60 ? '1 Stunde' : `${String(min / 60).replace('.', ',')} Stunden`);

export interface Draft { subject: string; body: string; lacks: string[] }

export function draftEmail(l: LeadFields): Draft {
  const lacks: string[] = [];
  const need = (v: string | null, placeholder: string, name: string) => { if (v) return v; lacks.push(name); return `[${placeholder}]`; };
  const tour = need(l.tourType, 'Führung', 'prohlídka');
  const confirmed = l.status === 'confirmed' && !!l.confirmedDateTime;
  const at = l.confirmedDateTime;
  const when = at ? `${dayDe(at.slice(0, 10))}, ${at.slice(11)} Uhr` : l.preferredDateFrom ? `${rangeDe(l.preferredDateFrom, l.preferredDateTo)} (genauer Tag und Uhrzeit nach Absprache)` : null;

  const { lines, total } = calculate(l);
  const n = (x: number, one: string, many: string) => `${x} ${x === 1 ? one : many}`;
  const people = l.groupTotal ?? (l.groupAdults != null && l.groupMinors != null ? l.groupAdults + l.groupMinors : null);
  const split = [l.groupAdults ? n(l.groupAdults, 'Erwachsener', 'Erwachsene') : '', l.groupMinors ? n(l.groupMinors, 'Kind/Jugendlicher', 'Kinder und Jugendliche') : ''].filter(Boolean).join(', ');
  const eur = (x: number) => money(x, l.currency, 'de-DE');
  const label = { guide: 'Führung', adults: 'Eintritt Erwachsene', minors: 'Eintritt Kinder und Jugendliche', extra: l.extraLabel || 'Weitere Kosten' };
  // The breakdown is shown only when it adds up to the approved price.
  const breakdown = l.quoteAmount != null && total === l.quoteAmount && lines.length > 1
    ? lines.map((x) => `  ${label[x.key]}: ${x.count == null ? eur(x.sum) : `${x.count} × ${eur(x.unit)} = ${eur(x.sum)}`}`) : [];

  const body = [
    l.contactName ? `Guten Tag ${l.contactName},` : 'Guten Tag,', '',
    `vielen Dank für Ihre Anfrage. ${confirmed ? 'Hiermit bestätige ich Ihnen die Führung:' : 'Gern mache ich Ihnen folgendes Angebot:'}`, '',
    `Führung: ${tour}`,
    `Termin: ${need(when, 'Termin', 'termín')}`,
    ...(l.durationMinutes ? [`Dauer: ${lengthDe(l.durationMinutes)}`] : (lacks.push('délka'), [])),
    `Gruppe: ${need(people != null ? n(people, 'Person', 'Personen') : null, 'Personenzahl', 'počet osob')}${split ? ` (${split})` : ''}`,
    ...breakdown,
    `Gesamtpreis: ${need(l.quoteAmount != null ? eur(l.quoteAmount) : null, 'Preis', 'cena')}`, '',
    ...(confirmed ? ['Bei Fragen melden Sie sich gern bei mir.'] : ['Der Termin ist noch nicht fest reserviert. Wenn das Angebot für Sie passt, geben Sie mir bitte kurz Bescheid.']), '',
    'Herzliche Grüße aus Prag', 'Zuzana Manová', '+420 721 231 933',
  ].join('\n');
  return { subject: `${confirmed ? 'Bestätigung' : 'Angebot'}: ${tour} in Prag`, body, lacks };
}

export const reviewUrl = 'https://zuzapragtour.de/bewerten';
export const website = 'https://zuzapragtour.de';

export function thankYouEmail(l: LeadFields): Draft {
  return {
    subject: 'Danke für die gemeinsame Zeit in Prag!',
    lacks: [],
    body: [
      l.contactName ? `Guten Tag ${l.contactName},` : 'Guten Tag,',
      'vielen Dank, dass ich Ihnen Prag zeigen durfte! Ich hoffe, Sie haben viele schöne Erinnerungen mit nach Hause genommen.',
      'Welcher Moment unserer Führung ist Ihnen besonders in Erinnerung geblieben? Über ein paar Zeilen auf Google oder Tripadvisor würde ich mich sehr freuen.',
      reviewUrl,
      'Wenn Freunde, Bekannte oder Kolleginnen und Kollegen eine Reise nach Prag planen, empfehlen Sie mich gerne weiter. Hier finden Sie meine Führungen:',
      website,
      'Herzliche Grüße aus Prag\nZuzana Manová',
    ].join('\n\n'),
  };
}
