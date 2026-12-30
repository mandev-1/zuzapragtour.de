import React from 'react';
import { todayIso } from '../../lib/bookings';
import { collisions, leadName, type LeadSummary } from '../../lib/leads';
import { Icon, lengthCz } from './leadsShared';

const MONTHS = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
const DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
const two = (n: number) => String(n).padStart(2, '0');

const CSS = `
.zcal-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:14px 18px;border-bottom:1px solid var(--divider)}
.zcal-h h2{margin:0 auto 0 0;font-size:18px;font-weight:760}
.zcal-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.zcal-g>.d{padding:8px;font-size:14px;font-weight:650;color:var(--secondary);border-bottom:1px solid var(--divider)}
.zcal-c{min-height:104px;padding:6px;border-bottom:1px solid var(--row-divider);border-right:1px solid var(--row-divider);display:flex;flex-direction:column;gap:4px;min-width:0}
.zcal-c:nth-child(7n){border-right:0}
.zcal-c.out{background:light-dark(#FAFBFC,var(--paper-warm))}
.zcal-c time{font-size:14px;color:var(--secondary);font-variant-numeric:tabular-nums}
.zcal-c.now time{align-self:flex-start;background:var(--primary);color:#fff;border-radius:6px;padding:0 6px;font-weight:700}
.zcal-e{border:0;border-radius:8px;background:var(--success-soft);color:light-dark(#0B4F3D,var(--success-text));padding:6px 8px;text-align:left;font:500 13px/1.35 var(--font-sans);cursor:pointer;overflow-wrap:anywhere;width:100%}
.zcal-e:hover{background:light-dark(#D5EEE5,#20544A)}
.zcal-e b{display:block;font-weight:750}
.zcal-e.sure{background:light-dark(#FBE6E8,var(--danger-soft));color:light-dark(#8C1D2C,var(--danger))}.zcal-e.maybe{background:light-dark(#FCF0DC,var(--warn-soft));color:light-dark(#6E4710,var(--warn))}
.zcal-e .k{display:block;font-weight:750}
.zcal-l{padding:8px 18px 16px;display:none;flex-direction:column;gap:8px}
.zcal-l .zcal-e{font-size:16px;padding:12px}
.zcal-n{margin:0;padding:16px 18px;font-size:16px;color:var(--secondary)}
@media(max-width:820px){.zcal-g{display:none}.zcal-l{display:flex}}
`;

/** Confirmed tours by month, with collisions. The data are the enquiries themselves. */
export function LeadsCalendar({ leads, onOpen }: { leads: LeadSummary[]; onOpen: (id: string) => void }) {
  const tours = leads.filter((l) => ['confirmed', 'completed'].includes(l.status) && !l.duplicateOf && l.confirmedDateTime)
    .sort((a, b) => a.confirmedDateTime!.localeCompare(b.confirmedDateTime!));
  const today = todayIso();
  // Opens on the month with the nearest tour.
  const [month, setMonth] = React.useState(() => (tours.find((l) => l.confirmedDateTime!.slice(0, 10) >= today)?.confirmedDateTime || today).slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const move = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMonth(d.toISOString().slice(0, 7)); };
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells = Math.ceil((lead + new Date(Date.UTC(y, m, 0)).getUTCDate()) / 7) * 7;
  const inMonth = tours.filter((l) => l.confirmedDateTime!.startsWith(month));

  const entry = (l: LeadSummary, withDay = false) => {
    const hits = l.status === 'confirmed' ? collisions(leads, l, l.id) : [];
    const kind = hits.some((h) => h.kind === 'sure') ? 'sure' : hits.length ? 'maybe' : '';
    return (
      <button type="button" key={l.id} className={`zcal-e ${kind}`} onClick={() => onOpen(l.id)}>
        <b>{withDay && `${Number(l.confirmedDateTime!.slice(8, 10))}. ${m}. `}{l.confirmedDateTime!.slice(11)} {leadName(l)}</b>
        {l.guide || 'Průvodce chybí'}, {l.durationMinutes ? lengthCz(l.durationMinutes) : 'délka chybí'}
        {kind && <span className="k">{kind === 'sure' ? 'Kolize' : 'Možná kolize'}: {hits.map((h) => `${h.lead.confirmedDateTime!.slice(11)} ${leadName(h.lead)}`).join(', ')}</span>}
      </button>
    );
  };

  return (
    <section className="zcl-card" aria-label="Kalendář potvrzených prohlídek">
      <style>{CSS}</style>
      <div className="zcal-h">
        <h2 aria-live="polite">{MONTHS[m - 1]} {y}</h2>
        <button type="button" className="zcl-btn" onClick={() => setMonth(today.slice(0, 7))}>Dnes</button>
        <button type="button" className="zcl-btn" aria-label="Předchozí měsíc" onClick={() => move(-1)}><Icon name="chevron_left" /></button>
        <button type="button" className="zcl-btn" aria-label="Další měsíc" onClick={() => move(1)}><Icon name="chevron_right" /></button>
      </div>
      <div className="zcal-g">
        {DAYS.map((d) => <div className="d" key={d}>{d}</div>)}
        {Array.from({ length: cells }, (_, i) => {
          const date = new Date(Date.UTC(y, m - 1, 1 - lead + i)).toISOString().slice(0, 10);
          const out = !date.startsWith(`${y}-${two(m)}`);
          return (
            <div key={date} className={`zcal-c ${out ? 'out' : ''} ${date === today ? 'now' : ''}`}>
              <time dateTime={date}>{Number(date.slice(8))}</time>
              {tours.filter((l) => l.confirmedDateTime!.startsWith(date)).map((l) => entry(l))}
            </div>
          );
        })}
      </div>
      <div className="zcal-l">{inMonth.map((l) => entry(l, true))}</div>
      {!inMonth.length && <p className="zcal-n">V tomhle měsíci není žádná potvrzená prohlídka. Objeví se tu, jakmile má poptávka stav Potvrzená a termín s časem.</p>}
    </section>
  );
}
