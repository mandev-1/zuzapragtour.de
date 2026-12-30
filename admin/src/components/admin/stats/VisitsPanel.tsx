import React from 'react';

/** One visit, ready to show (built in StatsDashboard.visitsPanelProps). */
export interface VisitRow {
  id: string; start: number; mobile: boolean; when: string; src: string; srcColor: string;
  steps: string[]; more: number; pages: number; dur: string;
  outcome: string; outcomeBg: string; outcomeFg: string; contact: boolean;
  tags: string[]; open: () => void;
}

const CSS = `
.zvp{background:var(--surface);border:1px solid var(--border-card);border-radius:18px;box-shadow:0 1px 2px rgba(21,25,38,.04);padding:20px 22px;font-size:12.5px;color:var(--ink)}
.zvp h3{margin:0;font-size:20px;font-weight:760;line-height:1.15;letter-spacing:-.035em}
.zvp p{margin:4px 0 0;line-height:1.5;color:light-dark(#5F646E,var(--ink-soft));max-width:76ch}
.zvp .ms{font-family:'Material Symbols Outlined';font-size:17px;line-height:1;font-feature-settings:'liga'}
.zvp-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px 24px;flex-wrap:wrap}
.zvp-head>div{flex:1 1 320px}
.zvp-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;border:1px solid var(--border-control);background:var(--surface);color:var(--ink-soft);border-radius:10px;padding:6px 12px;font-size:12.5px;font-weight:650;cursor:pointer;white-space:nowrap}
.zvp-btn:hover{background:var(--canvas)}
.zvp-btn.dark{background:var(--primary);border-color:var(--primary);color:#fff}.zvp-btn.dark:hover{background:var(--primary-hover)}
.zvp-btn:disabled{opacity:.45;cursor:default}
.zvp-note{display:flex;align-items:center;gap:8px;margin-bottom:16px;padding:9px 12px;border-radius:10px;background:var(--pending);color:light-dark(#7A5418,var(--warn));line-height:1.45}
.zvp-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}
.zvp-chip{display:inline-flex;gap:6px;border:1px solid var(--border-card);background:var(--surface);color:var(--ink-soft);border-radius:999px;padding:5px 12px;font-size:12px;cursor:pointer}
.zvp-chip[aria-pressed=true]{background:var(--active-control);border-color:var(--active-control);color:#F4F5F6}
.zvp-chip i{font-style:normal;opacity:.65;font-variant-numeric:tabular-nums}
.zvp-period{margin-top:16px;padding:16px;border:1px solid var(--border-control);border-radius:12px;background:light-dark(#F9FAFB,var(--paper-warm))}
.zvp-fields{display:flex;gap:12px;flex-wrap:wrap}
.zvp-fields label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:var(--secondary)}
.zvp-fields input,.zvp-fields select{min-height:38px;border:1px solid var(--border-control);border-radius:9px;background:var(--surface);padding:7px 10px;font:500 13px/1.3 inherit;font-family:inherit;color:var(--ink)}
.zvp-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px}
.zvp-warn{color:light-dark(#A8323F,var(--danger));font-weight:650}
.zvp-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:50px;margin-top:12px;padding:7px 10px;border-radius:10px;color:light-dark(#5F646E,var(--ink-soft))}
.zvp-bar.on{position:sticky;top:8px;z-index:3;background:var(--wine-tint);color:var(--ink);font-weight:650}
.zvp-bar .sp{flex:1}
.zvp-scroll{overflow-x:auto}
.zvp-table{min-width:860px}
.zvp-row{display:grid;grid-template-columns:28px 92px 20px 104px minmax(0,1fr) 28px 76px 96px 112px;gap:10px;align-items:center;padding:7px 10px;border-bottom:1px solid var(--divider);cursor:pointer}
.zvp-row:hover{background:light-dark(#F9FAFB,var(--paper-warm))}.zvp-row.sel{background:light-dark(#F1F5FA,var(--selected))}
.zvp-row.th{cursor:default;background:none;font-size:11.5px;font-weight:650;color:light-dark(#5F646E,var(--ink-soft))}
.zvp-row.off>:not(.keep){opacity:.55}
.zvp-row .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.zvp-check{display:grid;place-items:center;width:28px;height:32px;cursor:pointer}
.zvp-check input{width:16px;height:16px;margin:0;accent-color:var(--link);cursor:pointer}
.zvp-src{display:flex;align-items:center;gap:6px;min-width:0}.zvp-src b{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.zvp-src span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zvp-path{display:flex;align-items:center;gap:4px 5px;flex-wrap:wrap;min-width:0;font-size:11.5px}
.zvp-path span{padding:2px 7px;border-radius:4px;background:var(--canvas-alt);white-space:nowrap}
.zvp-out{justify-self:end;font-size:11px;font-weight:700;padding:2px 9px;border-radius:999px;white-space:nowrap}
.zvp-row .zvp-btn{justify-self:end;min-height:30px;padding:4px 10px;font-size:12px;border-color:transparent;background:transparent;color:var(--link)}
.zvp-row .zvp-btn:hover{background:var(--wine-tint)}
.zvp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100vw - 32px);padding:10px 12px 10px 16px;border-radius:12px;background:var(--surface-dark);color:#F4F5F6;font-size:13px;box-shadow:0 10px 30px rgba(21,25,38,.25)}
.zvp-toast button{border:0;border-radius:8px;background:rgba(255,255,255,.14);color:#fff;padding:7px 11px;font-size:12.5px;font-weight:650;cursor:pointer;white-space:nowrap}
.zvp button:focus-visible,.zvp input:focus-visible,.zvp select:focus-visible{outline:2px solid var(--link);outline-offset:2px}
@media(max-width:640px){.zvp{padding:16px}.zvp-fields label{width:100%}.zvp-fields input,.zvp-fields select{font-size:16px}}
`;

const FILTERS: [string, string][] = [['all', 'Vše'], ['conv', 'S kontaktem'], ['form', 'Odeslaný formulář'], ['read', 'Četli článek'], ['bounce', 'Odešli hned']];
const PAGE = 40;
const word = (n: number) => (n === 1 ? 'návštěva' : n >= 2 && n <= 4 ? 'návštěvy' : 'návštěv');
const acc = (n: number) => (n === 1 ? 'návštěvu' : word(n));
const two = (n: number) => String(n).padStart(2, '0');
const inputTime = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;

/**
 * DESIGN PREVIEW (dev server only): pick your own test visits and leave them out
 * of the statistics. `excluded` lives in memory, nothing is saved.
 */
export function VisitsPanel({ rows, excluded, onExcluded }: { rows: VisitRow[]; excluded: Set<string>; onExcluded: (next: Set<string>) => void }) {
  const [filter, setFilter] = React.useState('all');
  const [limit, setLimit] = React.useState(PAGE);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [period, setPeriod] = React.useState(false);
  const [from, setFrom] = React.useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return inputTime(d); });
  const [to, setTo] = React.useState(() => { const d = new Date(); d.setHours(23, 59, 0, 0); return inputTime(d); });
  const [device, setDevice] = React.useState('all');
  const [toast, setToast] = React.useState<{ text: string; before: Set<string> } | null>(null);
  const last = React.useRef(-1);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(t);
  }, [toast]);

  const counted = rows.filter((r) => !excluded.has(r.id));
  const off = rows.filter((r) => excluded.has(r.id));
  const inOff = filter === 'off';
  const list = inOff ? off : filter === 'all' ? counted : counted.filter((r) => r.tags.includes(filter));
  const shown = list.slice(0, limit);
  const sel = shown.filter((r) => picked.has(r.id));
  const a = new Date(from).getTime() / 1000;
  const b = new Date(to).getTime() / 1000 + 59;
  const match = counted.filter((r) => r.start >= a && r.start <= b && (device === 'all' || (device === 'm') === r.mobile));
  const contacts = match.filter((r) => r.contact).length;

  const change = (items: VisitRow[], exclude: boolean) => {
    const next = new Set(excluded);
    items.forEach((r) => (exclude ? next.add(r.id) : next.delete(r.id)));
    setToast({ text: `${items.length} ${word(items.length)} ${exclude ? 'se nepočítá' : 'se zase počítá'}`.replace(/^([234]) návštěvy se (ne|zase )počítá$/, '$1 návštěvy se $2počítají'), before: excluded });
    setPicked(new Set());
    onExcluded(next);
  };
  const pick = (i: number, on: boolean, range: boolean) => {
    const next = new Set(picked);
    const start = range && last.current >= 0 ? Math.min(last.current, i) : i;
    const end = range && last.current >= 0 ? Math.max(last.current, i) : i;
    shown.slice(start, end + 1).forEach((r) => (on ? next.add(r.id) : next.delete(r.id)));
    last.current = i;
    setPicked(next);
  };
  const show = (k: string) => { setFilter(k); setLimit(PAGE); setPicked(new Set()); last.current = -1; };

  return (
    <section className="zvp">
      <style>{CSS}</style>
      <div className="zvp-note"><span className="ms" aria-hidden="true">info</span>Ukázka návrhu s vymyšlenými návštěvami. Nic se neukládá, po obnovení stránky je vše zpět.</div>
      <div className="zvp-head">
        <div>
          <h3>Návštěvy jednotlivě</h3>
          <p>Vlastní testování označ a vyřaď ze statistik. Návštěvy se nemažou, kdykoli je můžeš vrátit. Kliknutím na řádek uvidíš celou cestu.</p>
        </div>
        <button type="button" className="zvp-btn" aria-expanded={period} onClick={() => setPeriod(!period)}><span className="ms" aria-hidden="true">date_range</span>Vyřadit celé období</button>
      </div>

      {period && (
        <form className="zvp-period" onSubmit={(e) => { e.preventDefault(); change(match, true); setPeriod(false); }}>
          <div className="zvp-fields">
            <label>Od<input type="datetime-local" required value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
            <label>Do<input type="datetime-local" required value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
            <label>Zařízení<select value={device} onChange={(e) => setDevice(e.target.value)}><option value="all">Všechna</option><option value="d">Jen počítač</option><option value="m">Jen mobil</option></select></label>
          </div>
          <div className="zvp-foot">
            <span aria-live="polite">V zobrazeném období odpovídá {match.length} {word(match.length)}.{contacts > 0 && <span className="zvp-warn"> Pozor, {contacts} s kontaktem.</span>}</span>
            <span style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="zvp-btn" onClick={() => setPeriod(false)}>Zrušit</button>
              <button type="submit" className="zvp-btn dark" disabled={!match.length}>Nepočítat {match.length} {acc(match.length)}</button>
            </span>
          </div>
        </form>
      )}

      <div className="zvp-chips">
        {FILTERS.map(([k, label]) => <button type="button" key={k} className="zvp-chip" aria-pressed={filter === k} onClick={() => show(k)}>{label}<i>{k === 'all' ? counted.length : counted.filter((r) => r.tags.includes(k)).length}</i></button>)}
        <button type="button" className="zvp-chip" aria-pressed={inOff} onClick={() => show('off')}>Nepočítané<i>{off.length}</i></button>
      </div>

      <div className={`zvp-bar ${sel.length ? 'on' : ''}`}>
        {sel.length ? (
          <>
            <span>Vybráno: {sel.length}</span><span className="sp" />
            <button type="button" className="zvp-btn" onClick={() => setPicked(new Set())}>Zrušit výběr</button>
            <button type="button" className="zvp-btn dark" onClick={() => change(sel, !inOff)}>{inOff ? 'Počítat znovu' : `Nepočítat ${sel.length} ${acc(sel.length)}`}</button>
          </>
        ) : <span>{list.length} {word(list.length)}{inOff ? ' mimo statistiky' : ` · ${list.filter((r) => r.contact).length} s kontaktem`}. Se Shiftem označíš víc řádků najednou.</span>}
      </div>

      <div className="zvp-scroll">
        <div className="zvp-table">
          <div className="zvp-row th">
            <label className="zvp-check"><input type="checkbox" aria-label="Vybrat všechny zobrazené" disabled={!shown.length} checked={!!shown.length && sel.length === shown.length} onChange={(e) => setPicked(new Set(e.target.checked ? shown.map((r) => r.id) : []))} /></label>
            <span>Kdy</span><span /><span>Zdroj</span><span>Cesta webem</span><span className="r">Str.</span><span className="r">Doba</span><span className="r">Výsledek</span><span />
          </div>
          {shown.map((r, i) => (
            <div key={r.id} className={`zvp-row ${picked.has(r.id) ? 'sel' : ''} ${inOff ? 'off' : ''}`} onClick={r.open}>
              <label className="zvp-check keep" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={`Vybrat návštěvu ${r.when}`} checked={picked.has(r.id)} onChange={(e) => pick(i, e.target.checked, !!(e.nativeEvent as MouseEvent).shiftKey)} /></label>
              <span style={{ whiteSpace: 'nowrap' }}>{r.when}</span>
              <span className="ms" title={r.mobile ? 'Mobil' : 'Počítač'}>{r.mobile ? 'smartphone' : 'computer'}</span>
              <span className="zvp-src"><b style={{ background: r.srcColor }} /><span>{r.src}</span></span>
              <div className="zvp-path">{r.steps.map((s, j) => <React.Fragment key={j}>{j > 0 && '→'}<span>{s}</span></React.Fragment>)}{r.more > 0 && `+${r.more}`}</div>
              <span className="r">{r.pages}</span><span className="r">{r.dur}</span>
              <span className="zvp-out" style={{ background: r.outcomeBg, color: r.outcomeFg }}>{r.outcome}</span>
              <button type="button" className="zvp-btn keep" onClick={(e) => { e.stopPropagation(); change([r], !inOff); }}>{inOff ? 'Počítat znovu' : 'Nepočítat'}</button>
            </div>
          ))}
          {!shown.length && <p style={{ padding: '14px 10px' }}>{inOff ? 'Zatím nic. Návštěvy, které vyřadíš, najdeš tady.' : 'Žádné návštěvy pro tento filtr.'}</p>}
        </div>
      </div>
      {list.length > limit && <button type="button" className="zvp-btn" style={{ marginTop: 14 }} onClick={() => setLimit(limit + PAGE)}>Zobrazit další (zbývá {list.length - limit})</button>}
      {toast && <div className="zvp-toast" role="status">{toast.text}<button type="button" onClick={() => { onExcluded(toast.before); setToast(null); }}>Vrátit zpět</button></div>}
    </section>
  );
}
