import React from 'react';
import { formatDateCz } from '../../lib/bookings';
import { LANG_LABEL, STATUS_META, TURN_LABEL, leadName, turn, type LeadSummary, type Status } from '../../lib/leads';
import { money } from '../../lib/quote';

export const Icon = ({ name }: { name: string }) => <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;
export const day = (iso: string) => new Date(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
export const dayTime = (iso: string) => new Date(iso).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const errText = (e: unknown) => (e instanceof Error ? e.message : 'Neznámá chyba.');
export const lengthCz = (m: number) => (m < 60 ? `${m} min` : `${String(Math.round((m / 60) * 100) / 100).replace('.', ',')} h`);
export type Notify = (msg: string, err?: boolean) => void;

const TURN_TAG = { us: { background: 'light-dark(#FCF0DC,var(--warn-soft))', color: 'light-dark(#7A4F12,var(--warn))' }, client: { background: 'var(--wine-tint)', color: 'var(--link)' } };
/** While an enquiry is open: whose turn it is. Otherwise its status. */
export function Tag({ l }: { l: LeadSummary }) {
  const t = turn(l);
  if (l.duplicateOf) return <span className="zcl-tag line">Duplicita</span>;
  if (t && l.status !== 'confirmed') return <span className="zcl-tag" style={TURN_TAG[t]}>{TURN_LABEL[t]}</span>;
  return <span className="zcl-tag" style={{ background: STATUS_META[l.status].bg, color: STATUS_META[l.status].fg }}>{STATUS_META[l.status].label}</span>;
}

/** A field value as people read it, in the timeline and in conflicts. */
export function show(k: string, v: unknown, leads: LeadSummary[]): string {
  if (v === null || v === undefined || v === '') return k === 'waitingOn' ? 'podle stavu' : 'nevyplněno';
  if (k === 'status') return STATUS_META[v as Status]?.label || String(v);
  if (k === 'waitingOn') return v === 'us' ? 'my' : 'klient';
  if (k === 'language') return LANG_LABEL[v as 'de'] || String(v);
  if (k === 'durationMinutes') return lengthCz(Number(v));
  if (['guideFee', 'ticketAdult', 'ticketMinor', 'extraCost', 'quoteAmount'].includes(k)) return money(Number(v), null);
  if (k === 'duplicateOf') { const l = leads.find((x) => x.id === v); return l ? leadName(l) : 'smazaná poptávka'; }
  if (k === 'confirmedDateTime') return `${formatDateCz(String(v).slice(0, 10))} v ${String(v).slice(11)}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return formatDateCz(String(v));
  return String(v);
}
