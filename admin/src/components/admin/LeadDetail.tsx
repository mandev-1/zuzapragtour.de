import React from 'react';
import { cleanPhoneForWa, formatDateCz } from '../../lib/bookings';
import {
  ADMIN_STATUSES, ApiError, AUTHOR, FIELD_LABEL, LANG_LABEL, SOURCE_LABEL, STATUSES, STATUS_META,
  addNote, attentionText, collisions, deleteLead, doubts, fetchLead, findSame, isClosed, leadName, patchLead, termConflicts, turn,
  type Lead, type LeadEvent, type LeadFields, type LeadSummary, type Role, type Status,
} from '../../lib/leads';
import { calculate, draftEmail, money, reviewUrl, thankYouEmail, website } from '../../lib/quote';
import { Icon, Tag, day, dayTime, errText, lengthCz, show, type Notify } from './leadsShared';

interface DetailProps {
  id: string; role: Role; leads: LeadSummary[]; dirty: React.RefObject<boolean>;
  onOpen: (id: string) => void; onNotify: Notify; onChange: (l: Lead) => void; onDeleted: () => void;
}

/** The detail is plain text; each part turns into a form on its own. */
type Part = 'step' | 'request' | 'quote';
const PART: Record<Part, (keyof LeadFields)[]> = {
  step: ['status', 'waitingOn', 'nextAction', 'nextFollowUpAt', 'lastContactAt', 'assignedTo'],
  request: ['tourType', 'preferredDateFrom', 'preferredDateTo', 'groupAdults', 'groupMinors', 'groupTotal', 'requirements', 'language', 'contactName', 'contactEmail', 'contactPhone', 'organization', 'sourceReference', 'duplicateOf'],
  quote: ['groupAdults', 'groupMinors', 'confirmedDateTime', 'guide', 'durationMinutes', 'currency', 'guideFee', 'ticketAdult', 'ticketMinor', 'extraLabel', 'extraCost', 'quoteAmount'],
};
const MONTH_GEN = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
function range(from: string, to: string | null): string {
  const [y, m, d] = from.split('-').map(Number);
  if (!to || to === from) return `${d}. ${MONTH_GEN[m - 1]} ${y}`;
  const [y2, m2, d2] = to.split('-').map(Number);
  return `${d}.${y !== y2 ? ` ${MONTH_GEN[m - 1]} ${y}` : m !== m2 ? ` ${MONTH_GEN[m - 1]}` : ''}${y === y2 && m === m2 ? '–' : ' – '}${d2}. ${MONTH_GEN[m2 - 1]} ${y2}`;
}
const personsCz = (n: number) => `${n} ${n === 1 ? 'osoba' : n < 5 && n > 0 ? 'osoby' : 'osob'}`;

/** A link to the message, when the reference holds one. Only https is opened. */
function messageLink(ref: string | null): { url: string; label: string } | null {
  const url = ref?.match(/https:\/\/\S+/)?.[0];
  if (!url) return null;
  try {
    const { hostname } = new URL(url);
    return { url, label: /(^|\.)(outlook\.(com|live\.com|office\.com|office365\.com|cloud\.microsoft)|office\.com)$/.test(hostname) ? 'Otevřít v Outlooku' : 'Otevřít zprávu' };
  } catch { return null; }
}

export function LeadDetail({ id, role, leads, dirty, onOpen, onNotify, onChange, onDeleted }: DetailProps) {
  const isAdmin = role === 'admin';
  const [lead, setLead] = React.useState<Lead | null>(null);
  const [error, setError] = React.useState('');
  const [editing, setEditing] = React.useState<Part[]>([]);
  const [edits, setEdits] = React.useState<Partial<LeadFields>>({});
  const [reason, setReason] = React.useState('');
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [saveError, setSaveError] = React.useState('');
  const [clash, setClash] = React.useState<string[] | null>(null); // fields changed on both sides
  const [allEvents, setAllEvents] = React.useState(false);
  const [mail, setMail] = React.useState<{ subject: string; body: string; lacks: string[] } | null>(null);

  // The list row changes when a note is appended elsewhere (the add dialog): reload then.
  const listVersion = leads.find((l) => l.id === id)?.version;
  React.useEffect(() => {
    let alive = true;
    if (lead && (listVersion === undefined || listVersion <= lead.version)) return;
    fetchLead(id).then((d) => { if (alive) { setLead(d.lead); setError(''); } }).catch((e) => { if (alive) setError(errText(e)); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, listVersion]);

  const isDirty = Object.keys(edits).length > 0 || !!note.trim();
  React.useEffect(() => { dirty.current = isDirty; return () => { dirty.current = false; }; }, [dirty, isDirty]);

  if (!lead) {
    return (
      <div className="zcl-empty" role={error ? 'alert' : undefined}>
        {error ? <><h3>Poptávka se neotevřela</h3>{error}<br /><button type="button" className="zcl-btn" onClick={() => onOpen('')}>Zpět na seznam</button></> : 'Načítám poptávku…'}
      </div>
    );
  }

  const now = { ...lead, ...edits };
  const accept = (l: Lead) => { setLead(l); onChange(l); };
  const open = (p: Part) => setEditing((x) => (x.includes(p) ? x : [...x, p]));
  const edit = <K extends keyof LeadFields>(k: K, v: LeadFields[K]) => {
    setSaveError('');
    setEdits((e) => {
      const { [k]: _old, ...rest } = e;
      return v === lead[k] ? (rest as Partial<LeadFields>) : { ...e, [k]: v };
    });
  };
  const cancel = (p: Part) => {
    setEdits((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !PART[p].includes(k as keyof LeadFields))) as Partial<LeadFields>);
    if (p === 'step') setReason('');
    setSaveError('');
    setEditing((x) => x.filter((y) => y !== p));
  };
  const statusChanged = edits.status !== undefined;
  const statusLocked = !isAdmin && ADMIN_STATUSES.includes(lead.status);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!Object.keys(edits).length) { setEditing([]); return; }
    setBusy(true); setSaveError('');
    try {
      accept((await patchLead(id, lead.version, edits, reason)).lead);
      setEdits({}); setReason(''); setClash(null); setEditing([]);
      onNotify('Změny jsou uložené.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.data?.lead) {
        const fresh = err.data.lead as Lead;
        const keep = Object.fromEntries(Object.entries(edits).filter(([k, v]) => v !== fresh[k as keyof LeadFields])) as Partial<LeadFields>;
        setClash(Object.keys(keep).filter((k) => fresh[k as keyof LeadFields] !== lead[k as keyof LeadFields]));
        setEdits(keep);
        accept(fresh);
        onNotify('Neuloženo. Záznam mezitím změnil někdo jiný.', true);
      } else setSaveError(errText(err));
    }
    setBusy(false);
  };
  const putNote = async (text: string, done: string): Promise<boolean> => {
    if (!text.trim() || busy) return false;
    setBusy(true);
    let ok = false;
    try { accept((await addNote(id, text)).lead); ok = true; onNotify(done); } catch (err) { onNotify(`Neuloženo. ${errText(err)}`, true); }
    setBusy(false);
    return ok;
  };
  const remove = async () => {
    if (!window.confirm(`Smazat poptávku ${leadName(lead)} i s celou historií? Nejde to vrátit.`)) return;
    try { await deleteLead(id); dirty.current = false; onNotify('Poptávka je smazaná.'); onDeleted(); } catch (err) { onNotify(`Nesmazáno. ${errText(err)}`, true); }
  };

  /* Field helpers: label + control, with the other person's value after a conflict. */
  const wrap = (k: keyof LeadFields, control: React.ReactNode, full = false) => (
    <label className={`zcl-f ${full ? 'full' : ''}`}>{FIELD_LABEL[k]}{control}
      {clash?.includes(k) && edits[k] !== undefined && <span className="cur">Teď uloženo: {show(k, lead[k], leads)}</span>}
    </label>
  );
  type TextKey = 'contactName' | 'contactEmail' | 'contactPhone' | 'organization' | 'tourType' | 'sourceReference' | 'extraLabel' | 'guide';
  type NumKey = 'groupAdults' | 'groupMinors' | 'groupTotal' | 'guideFee' | 'ticketAdult' | 'ticketMinor' | 'extraCost' | 'quoteAmount';
  const txt = (k: TextKey, type = 'text', full = false) => wrap(k, <input type={type} name={k} value={now[k] ?? ''} list={k === 'guide' ? 'zcl-guides' : undefined} onChange={(e) => edit(k, e.target.value || null)} />, full);
  const date = (k: 'preferredDateFrom' | 'preferredDateTo' | 'lastContactAt' | 'nextFollowUpAt') => wrap(k, <input type="date" name={k} value={now[k] ?? ''} onChange={(e) => edit(k, e.target.value || null)} />);
  const num = (k: NumKey, step = 1) => wrap(k, <input type="number" name={k} min={0} max={step === 1 ? 999 : undefined} step={step} value={now[k] ?? ''} onChange={(e) => {
    edit(k, e.target.value === '' ? null : Number(e.target.value));
    if (step !== 1 && e.target.value !== '' && !now.currency) edit('currency', 'EUR'); // most guests pay in euros; visible and changeable
  }} />);

  const editBtn = (p: Part) => !editing.includes(p) && <button type="button" className="zcl-btn quiet zcl-edit" onClick={() => open(p)}><Icon name="edit" />Upravit</button>;
  const formFoot = (p: Part) => (
    <div className="zcl-ff">
      <button type="submit" className="zcl-btn primary" disabled={busy}>{busy ? 'Ukládá se…' : 'Uložit změny'}</button>
      <button type="button" className="zcl-btn quiet" disabled={busy} onClick={() => cancel(p)}>Zrušit</button>
      {saveError && <span className="zcl-due" role="alert">{saveError}</span>}
    </div>
  );
  const row = (label: string, value: React.ReactNode, hint?: React.ReactNode) => (
    <div><dt>{label}</dt><dd>{value || <span className="zcl-none">Chybí</span>}{hint && <span className="zcl-hintline">{hint}</span>}</dd></div>
  );

  const closed = isClosed(now);
  const who = turn(now);
  const urgent = attentionText(lead);
  const same = findSame(leads, now, id);
  const hits = closed ? [] : collisions(leads, now, id);
  const sameDay = closed ? [] : termConflicts(leads, now, id).filter((c) => !hits.some((h) => h.lead.id === c.id));
  const original = lead.duplicateOf ? leads.find((l) => l.id === lead.duplicateOf) : undefined;
  const phoneIntl = /^\s*(\+|00)/.test(lead.contactPhone || '');
  const link = messageLink(lead.sourceReference);
  const calc = calculate(now);
  const total = now.groupTotal ?? (now.groupAdults != null && now.groupMinors != null ? now.groupAdults + now.groupMinors : null);
  const split = [now.groupAdults != null && `dospělí: ${now.groupAdults}`, now.groupMinors != null && `děti a mladiství: ${now.groupMinors}`].filter(Boolean).join(', ');
  const events = [...lead.events].reverse();
  const eventsShown = allEvents ? events : events.slice(0, 3);
  const LINE = { guide: 'Cena průvodce', adults: 'Vstupy dospělí', minors: 'Vstupy děti', extra: now.extraLabel || 'Další náklady' };

  return (
    <>
      <div className="zcl-dh">
        <button type="button" className="zcl-btn quiet zcl-back" onClick={() => onOpen('')}><Icon name="arrow_back" />Seznam</button>
        <div className="who"><h2>{leadName(lead)}</h2>{lead.organization && <p>{lead.organization}</p>}</div>
        <Tag l={lead} />
      </div>

      <div className="zcl-db">
        <section className={`zcl-step ${closed ? 'off' : who || 'none'}`} aria-label="Další krok">
          <div className="zcl-sh"><h3>Další krok</h3>{editBtn('step')}</div>
          {editing.includes('step') ? (
            <form onSubmit={save}>
              <div className="zcl-grid">
                {wrap('nextAction', <textarea name="nextAction" value={now.nextAction ?? ''} maxLength={500} placeholder="Co je potřeba udělat" onChange={(e) => edit('nextAction', e.target.value || null)} />, true)}
                {date('nextFollowUpAt')}
                {wrap('waitingOn', (
                  <select name="waitingOn" value={now.waitingOn ?? ''} onChange={(e) => edit('waitingOn', (e.target.value || null) as LeadFields['waitingOn'])}>
                    <option value="">Podle stavu</option><option value="us">My</option><option value="client">Klient</option>
                  </select>
                ))}
                {wrap('status', (
                  <select name="status" value={now.status} disabled={statusLocked} onChange={(e) => {
                    const s = e.target.value as Status;
                    edit('status', s);
                    edit('waitingOn', null); // a new status starts a new turn
                    if (s === 'confirmed' && !now.confirmedDateTime) open('quote');
                  }}>
                    {STATUSES.map((s) => <option key={s} value={s} disabled={!isAdmin && ADMIN_STATUSES.includes(s)}>{STATUS_META[s].label}</option>)}
                  </select>
                ))}
                {wrap('assignedTo', <select name="assignedTo" value={now.assignedTo ?? ''} onChange={(e) => edit('assignedTo', (e.target.value || null) as LeadFields['assignedTo'])}><option value="">Nikdo</option><option>Martin</option><option>Zuzana</option></select>)}
                {date('lastContactAt')}
                {statusChanged && <label className="zcl-f full">Důvod změny stavu{isAdmin && ' (nepovinné)'}<input name="reason" required={!isAdmin} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Například: Zuzana volala, termín platí" /></label>}
              </div>
              {formFoot('step')}
            </form>
          ) : (
            <>
              <p className="what">{lead.nextAction || (closed ? 'Poptávka je uzavřená.' : 'Zatím není určený. Napiš, co je potřeba udělat.')}</p>
              <ul>
                <li><Icon name="person" />{lead.assignedTo ? `Řeší ${lead.assignedTo}` : 'Nikdo neřeší'}</li>
                {!closed && <li className={urgent ? 'hot' : ''}><Icon name="event" />{urgent || (lead.nextFollowUpAt ? `Ozvat se ${formatDateCz(lead.nextFollowUpAt)}` : 'Ozvat se: neurčeno')}</li>}
                <li><Icon name="flag" />{STATUS_META[lead.status].label}</li>
              </ul>
              {lead.status === 'contacted' && !lead.waitingOn && !lead.duplicateOf && <p className="ask">Kontaktováno, ale není zapsané, kdo je na řadě. Zatím počítáme s námi. Změníš to přes Upravit.</p>}
            </>
          )}
        </section>

        {clash && (
          <div className="zcl-warn" role="alert">
            Záznam mezitím změnil někdo jiný, proto se nic neuložilo. Vidíš aktuální verzi.
            {isDirty && ' Tvoje úpravy zůstaly vyplněné. Zkontroluj je a ulož znovu.'}
          </div>
        )}
        {lead.duplicateOf && (
          <div className="zcl-match">Označeno jako duplicita.{original && <button type="button" className="zcl-link" onClick={() => onOpen(original.id)}>Otevřít původní: {leadName(original)}</button>}</div>
        )}
        {doubts({ ...now, message: lead.message }).map((d) => <div className="zcl-warn" key={d}>{d}</div>)}
        {hits.map(({ lead: c, kind }) => (
          <div className={kind === 'sure' ? 'zcl-warn bad' : 'zcl-warn'} key={c.id}>
            {kind === 'sure' ? 'Kolize' : 'Možná kolize, u jedné z prohlídek chybí průvodce nebo délka'}: {show('confirmedDateTime', c.confirmedDateTime, leads)}{c.guide && `, ${c.guide}`}.
            <button type="button" className="zcl-link" onClick={() => onOpen(c.id)}>Otevřít: {leadName(c)}</button>
          </div>
        ))}
        {!lead.duplicateOf && same.length > 0 && (
          <div className="zcl-match">Stejný e-mail nebo telefon má i jiná poptávka.
            {same.slice(0, 4).map((s) => <button type="button" className="zcl-link" key={s.id} onClick={() => onOpen(s.id)}>{leadName(s)}, {day(s.receivedAt)}, {STATUS_META[s.status].label}</button>)}
          </div>
        )}

        <section aria-label="Poptávka">
          <div className="zcl-sh"><h3>Poptávka</h3>{editBtn('request')}</div>
          {editing.includes('request') ? (
            <form onSubmit={save}>
              <div className="zcl-grid">
                {txt('tourType', 'text', true)}
                {date('preferredDateFrom')}{date('preferredDateTo')}
                {num('groupTotal')}{num('groupAdults')}{num('groupMinors')}
                {wrap('language', <select name="language" value={now.language ?? ''} onChange={(e) => edit('language', (e.target.value || null) as LeadFields['language'])}><option value="">Neznámý</option>{Object.entries(LANG_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>)}
                {wrap('requirements', <textarea name="requirements" value={now.requirements ?? ''} placeholder="Co má nabídka obsahovat, chůze, zájmy, místo srazu" onChange={(e) => edit('requirements', e.target.value || null)} />, true)}
                {txt('contactName')}{txt('organization')}{txt('contactEmail', 'email')}{txt('contactPhone', 'tel')}
                {txt('sourceReference')}
                {wrap('duplicateOf', (
                  <select name="duplicateOf" value={now.duplicateOf ?? ''} onChange={(e) => edit('duplicateOf', e.target.value || null)}>
                    <option value="">Není duplicita</option>
                    {[...same, ...leads.filter((l) => l.id !== id && !l.duplicateOf && !same.includes(l)), ...(original && original.duplicateOf ? [original] : [])].map((l) => <option key={l.id} value={l.id}>{leadName(l)}, {day(l.receivedAt)}</option>)}
                  </select>
                ))}
              </div>
              {formFoot('request')}
            </form>
          ) : (
            <dl className="zcl-dl">
              {row('Prohlídka', lead.tourType)}
              {lead.confirmedDateTime
                ? row('Termín', show('confirmedDateTime', lead.confirmedDateTime, leads), lead.preferredDateFrom && `Požadovali: ${range(lead.preferredDateFrom, lead.preferredDateTo)}`)
                : row('Termín', lead.preferredDateFrom && range(lead.preferredDateFrom, lead.preferredDateTo), lead.preferredDateFrom && 'Termín prohlídky zatím není potvrzený.')}
              {row('Skupina', total != null && personsCz(total), split)}
              {row('Jazyk', lead.language && LANG_LABEL[lead.language])}
              {row('Kontakt', (lead.contactEmail || lead.contactPhone) && (
                <span className="zcl-contact">
                  {lead.contactEmail && (isAdmin ? <a href={`mailto:${encodeURIComponent(lead.contactEmail)}`}>{lead.contactEmail}</a> : <span>{lead.contactEmail}</span>)}
                  {lead.contactPhone && (isAdmin ? <a href={`tel:${lead.contactPhone.replace(/[^\d+]/g, '')}`}>{lead.contactPhone}</a> : <span>{lead.contactPhone}</span>)}
                  {isAdmin && phoneIntl && <a href={`https://wa.me/${cleanPhoneForWa(lead.contactPhone!).replace(/^00/, '')}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
                </span>
              ))}
            </dl>
          )}
        </section>

        {sameDay.length > 0 && (
          <div className="zcl-warn">V požadovaném termínu už jsou potvrzené prohlídky:
            {sameDay.slice(0, 4).map((c) => <button type="button" className="zcl-link" key={c.id} onClick={() => onOpen(c.id)}>{show('confirmedDateTime', c.confirmedDateTime, leads)}, {leadName(c)}</button>)}
          </div>
        )}

        <div className="zcl-folds">
          {lead.requirements && !editing.includes('request') && (
            <details open><summary><Icon name="checklist" />Co má obsahovat nabídka</summary><p className="zcl-quote">{lead.requirements}</p></details>
          )}

          <details open={editing.includes('quote') || lead.quoteAmount != null || undefined}>
            <summary><Icon name="payments" />Nabídka a potvrzení{lead.quoteAmount != null && <span className="v">{money(lead.quoteAmount, lead.currency)}</span>}</summary>
            {editing.includes('quote') ? (
              <form onSubmit={save}>
                <h4>Potvrzený termín</h4>
                <div className="zcl-grid">
                  {wrap('confirmedDateTime', <input type="datetime-local" name="confirmedDateTime" value={now.confirmedDateTime ?? ''} onChange={(e) => edit('confirmedDateTime', e.target.value || null)} />)}
                  {txt('guide')}
                  <datalist id="zcl-guides">{[...new Set(['Zuzana', ...leads.map((l) => l.guide)])].filter(Boolean).map((g) => <option key={g} value={g!} />)}</datalist>
                  {wrap('durationMinutes', (
                    <select name="durationMinutes" value={now.durationMinutes ?? ''} onChange={(e) => edit('durationMinutes', e.target.value ? Number(e.target.value) : null)}>
                      <option value="">Nevybráno</option>
                      {[...new Set([60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480, ...(now.durationMinutes ? [now.durationMinutes] : [])])].sort((a, b) => a - b).map((x) => <option key={x} value={x}>{lengthCz(x)}</option>)}
                    </select>
                  ))}
                </div>
                <h4>Kalkulace</h4>
                <div className="zcl-grid">
                  {wrap('currency', <select name="currency" value={now.currency ?? ''} onChange={(e) => edit('currency', (e.target.value || null) as LeadFields['currency'])}><option value="">Nevybráno</option><option>EUR</option><option>CZK</option></select>)}
                  {num('guideFee', 0.01)}{num('groupAdults')}{num('ticketAdult', 0.01)}{num('groupMinors')}{num('ticketMinor', 0.01)}{txt('extraLabel')}{num('extraCost', 0.01)}
                </div>
                <p className="zcl-sum" aria-live="polite">
                  {calc.total != null ? <>Součet: <b>{money(calc.total, now.currency)}</b></> : calc.lacks.length ? `K součtu chybí: ${calc.lacks.join(', ')}.` : 'Vyplň náklady a součet se spočítá.'}
                  {calc.total != null && calc.total !== now.quoteAmount && <button type="button" className="zcl-btn" onClick={() => edit('quoteAmount', calc.total)}>Použít jako cenu</button>}
                </p>
                <div className="zcl-grid">{num('quoteAmount', 0.01)}</div>
                {formFoot('quote')}
              </form>
            ) : (
              <>
                <dl className="zcl-dl">
                  {row('Potvrzeno', lead.confirmedDateTime ? show('confirmedDateTime', lead.confirmedDateTime, leads) : <span className="zcl-none">Zatím ne</span>)}
                  {row('Průvodce', lead.guide)}
                  {row('Délka', lead.durationMinutes && lengthCz(lead.durationMinutes))}
                  {calc.lines.map((x) => <div key={x.key}><dt>{LINE[x.key]}</dt><dd>{x.count != null && `${x.count} × ${money(x.unit, lead.currency)} = `}{money(x.sum, lead.currency)}</dd></div>)}
                  {row('Cena', lead.quoteAmount != null && <b>{money(lead.quoteAmount, lead.currency)}</b>)}
                </dl>
                {calc.total != null && lead.quoteAmount != null && calc.total !== lead.quoteAmount && <div className="zcl-warn">Kalkulace teď vychází na {money(calc.total, lead.currency)}, cena pro klienta je {money(lead.quoteAmount, lead.currency)}. Zkontroluj, která platí.</div>}
                <div className="zcl-ff">
                  {isAdmin && editBtn('quote')}
                  <button type="button" className="zcl-btn" disabled={Object.keys(edits).length > 0} onClick={() => setMail(draftEmail(lead))}><Icon name="mail" />Návrh německého e-mailu</button>
                  {!isAdmin && <span className="zcl-meta">Termín a cenu vyplňuje jen Martin nebo Zuzana.</span>}
                </div>
              </>
            )}
          </details>

          <button type="button" className="zcl-btn" disabled={Object.keys(edits).length > 0} onClick={() => setMail(thankYouEmail(lead))}>
            <Icon name="favorite" />Poděkování po prohlídce · HTML
          </button>

          <details>
            <summary><Icon name="mail" />{lead.source === 'web' ? 'Zpráva z formuláře' : 'Původní zpráva'}<span className="v">{day(lead.receivedAt)}</span></summary>
            <p className="zcl-meta">{SOURCE_LABEL[lead.source]}, přijato {dayTime(lead.receivedAt)}{lead.sourceReference && !link && <><br />Zdroj: {lead.sourceReference}</>}</p>
            {link && <a className="zcl-btn" href={link.url} target="_blank" rel="noopener noreferrer"><Icon name="open_in_new" />{link.label}</a>}
            <p className="zcl-quote">{lead.message || 'Bez zprávy.'}</p>
          </details>

          <details open>
            <summary><Icon name="history" />Poznámky a historie</summary>
            <form className="zcl-add" onSubmit={async (e) => { e.preventDefault(); if (await putNote(note, 'Poznámka je uložená.')) setNote(''); }}>
              <textarea aria-label="Nová poznámka" placeholder="Co se stalo nebo na čem jste se domluvili" value={note} maxLength={20000} onChange={(e) => setNote(e.target.value)} />
              {note.trim() && <div><button type="submit" className="zcl-btn primary" disabled={busy}>Přidat poznámku</button></div>}
            </form>
            {eventsShown.map((ev) => <EventRow key={ev.id} ev={ev} leads={leads} />)}
            {events.length > eventsShown.length && <button type="button" className="zcl-btn quiet" onClick={() => setAllEvents(true)}>Zobrazit celou historii ({events.length})</button>}
          </details>
        </div>
      </div>

      <div className="zcl-df">
        <span>Uloženo {dayTime(lead.updatedAt)}</span>
        {isAdmin && <button type="button" className="zcl-btn quiet danger" onClick={remove}><Icon name="delete" />Smazat</button>}
      </div>

      {mail && <MailDialog mail={mail} to={isAdmin ? lead.contactEmail : null} busy={busy} lang={lead.language} isAdmin={isAdmin} onNotify={onNotify} onClose={() => setMail(null)}
        onSave={async (text) => { if (await putNote(text, 'Návrh je v historii.')) setMail(null); }} />}
    </>
  );
}

function MailDialog({ mail, to, lang, isAdmin, busy, onSave, onClose, onNotify }: {
  mail: { subject: string; body: string; lacks: string[] }; to: string | null; lang: LeadFields['language']; isAdmin: boolean; busy: boolean;
  onSave: (text: string) => void; onClose: () => void; onNotify: Notify;
}) {
  const [subject, setSubject] = React.useState(mail.subject);
  const [body, setBody] = React.useState(mail.body);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const preview = React.useRef<HTMLDivElement>(null);
  const copyHtml = async (openMail = false) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([preview.current!.outerHTML], { type: 'text/html' }),
        'text/plain': new Blob([body], { type: 'text/plain' }),
      })]);
      if (openMail && to) {
        window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}`;
        return;
      }
      onNotify('Vlož návrh do těla e-mailu. Předmět zkopíruj zvlášť.');
    } catch {
      onNotify('Kopírování se nepovedlo. Označ a zkopíruj obsah náhledu.', true);
    }
  };
  const copy = () => navigator.clipboard.writeText(`${subject}\n\n${body}`).then(() => onNotify('Návrh je zkopírovaný.'), () => onNotify('Kopírování se nepovedlo. Označ text ručně.', true));
  return (
    <div className="zcl-bg">
      <div className="zcl-modal" role="dialog" aria-modal="true" aria-labelledby="zcl-mail-title">
        <div className="zcl-h"><h2 id="zcl-mail-title">Návrh e-mailu</h2><button type="button" className="zcl-btn quiet" onClick={onClose} aria-label="Zavřít"><Icon name="close" /></button></div>
        <div className="zcl-mb">
          {mail.lacks.length > 0 && <div className="zcl-warn">V poptávce chybí: {mail.lacks.join(', ')}. Doplň text v hranatých závorkách.</div>}
          {lang && lang !== 'de' && <div className="zcl-warn">Host píše jazykem: {LANG_LABEL[lang].toLowerCase()}. Návrh je německy.</div>}
          <label className="zcl-f">Předmět<input autoFocus value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
          <label className="zcl-f">Text<textarea style={{ minHeight: 340 }} value={body} onChange={(e) => setBody(e.target.value)} /></label>
          <details>
            <summary><Icon name="preview" />Náhled HTML</summary>
            <div ref={preview} lang="de" style={{ font: '16px/1.6 Georgia, serif', color: '#30272a', padding: 20, background: '#fffaf5', borderTop: '3px solid #792f40', overflowWrap: 'anywhere' }}>
              {body.split(/\n{2,}/).map((paragraph, i) => (
                <p key={i} style={{ margin: '0 0 16px' }}>
                  {paragraph === reviewUrl ? <a href={reviewUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', padding: '10px 18px', background: '#792f40', color: '#fff', borderRadius: 6, textDecoration: 'none' }}>Führung bewerten</a>
                    : paragraph === website ? <a href={website} target="_blank" rel="noopener noreferrer" style={{ color: '#792f40' }}>zuzapragtour.de</a>
                    : paragraph.split('\n').map((line, j) => <React.Fragment key={j}>{j > 0 && <br />}{line}</React.Fragment>)}
                </p>
              ))}
            </div>
          </details>
          <p className="zcl-meta">{to ? 'Nastav Spark jako výchozí poštu, pokud ho chceš používat. Klikni na „Otevřít v poště“ a do těla zprávy vlož HTML přes ⌘V nebo Ctrl+V.' : 'HTML vlož do těla e-mailu. Předmět zkopíruj zvlášť.'} Nic se neodesílá samo.{!isAdmin && ' Než se e-mail odešle, musí ho schválit Martin nebo Zuzana.'}</p>
        </div>
        <div className="zcl-mf">
          <button type="button" className="zcl-btn" disabled={busy} onClick={() => onSave(`Návrh e-mailu, neodesláno\n\n${subject}\n\n${body}`)}>Uložit do historie</button>
          <button type="button" className={`zcl-btn ${to ? '' : 'primary'}`} onClick={copy}><Icon name="content_copy" />Kopírovat</button>
          <button type="button" className="zcl-btn" onClick={() => copyHtml()}>Kopírovat HTML</button>
          {to && <a className="zcl-btn" href={`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`}><Icon name="mail" />Otevřít jako text</a>}
          {to && <button type="button" className="zcl-btn primary" onClick={() => copyHtml(true)}><Icon name="outgoing_mail" />Otevřít v poště</button>}
        </div>
      </div>
    </div>
  );
}

function EventRow({ ev, leads }: { ev: LeadEvent; leads: LeadSummary[] }) {
  return (
    <div className="zcl-msg">
      <div className="zcl-meta">{dayTime(ev.at)}, {AUTHOR(ev.author, ev.via)}</div>
      {ev.type === 'created' && <p>Poptávka založená</p>}
      {ev.fields && (
        <ul className="zcl-chg">
          {Object.entries(ev.fields).map(([k, [a, b]]) => <li key={k}><strong>{FIELD_LABEL[k as keyof LeadFields] || k}:</strong> {show(k, a, leads)} → {show(k, b, leads)}</li>)}
        </ul>
      )}
      {ev.text && <p>{ev.type === 'change' ? `Důvod: ${ev.text}` : ev.text}</p>}
    </div>
  );
}
