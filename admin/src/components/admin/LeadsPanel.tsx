import React from 'react';
import { formatDateCz, todayIso } from '../../lib/bookings';
import {
  LANG_LABEL, SOURCE_LABEL, STATUSES, STATUS_META, VIEWS,
  addNote, attention, attentionText, createLead, dismissEnquiry, doubts, exportLeads, fetchEnquiries, fetchLeads, findSame,
  isClosed, leadFromEnquiry, leadName, parseMessage, termConflicts, turn,
  type Enquiry, type Lead, type LeadFields, type LeadSource, type LeadSummary, type NewLead, type Role, type ViewKey,
} from '../../lib/leads';
import { LeadDetail } from './LeadDetail';
import { LeadsCalendar } from './LeadsCalendar';
import { Icon, Tag, day, errText, show, type Notify } from './leadsShared';

export interface LeadsHandle {
  openNew: () => void;
  exportCsv: () => void;
  /** The open record has unsaved edits. */
  dirty: () => boolean;
}

const CSS = `
.zcl{display:flex;flex-direction:column;gap:16px;font:400 16px/1.5 var(--font-sans);color:var(--ink)}
.zcl *{box-sizing:border-box}
.zcl .material-symbols-outlined{font-size:20px}
.zcl button:focus-visible,.zcl a:focus-visible,.zcl summary:focus-visible{outline:2px solid var(--link);outline-offset:2px}
.zcl-card{background:var(--surface);border:1px solid var(--border-card);border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);overflow:hidden;min-width:0}
.zcl-h{display:flex;align-items:center;gap:8px;padding:14px 18px;border-bottom:1px solid var(--divider)}
.zcl-h h2{margin:0;font-size:17px;font-weight:760}
.zcl-h .n{font-size:14px;font-weight:700;color:light-dark(#7A4F12,var(--warn));background:light-dark(#FCF0DC,var(--warn-soft));border-radius:999px;padding:1px 9px}
.zcl-h .hint{margin-left:auto;font-size:14px;color:var(--secondary)}
.zcl-btn{border:1px solid var(--border-control);background:var(--surface);border-radius:10px;min-height:40px;padding:8px 14px;font:650 15px/1.2 var(--font-sans);color:light-dark(#3C414C,var(--ink-soft));cursor:pointer;display:inline-flex;align-items:center;gap:7px;text-decoration:none;white-space:nowrap}
.zcl-btn:hover{border-color:var(--link);color:var(--link)}
.zcl-btn.primary{border-color:var(--primary);background:var(--primary);color:#fff}
.zcl-btn.primary:hover{background:var(--primary-hover)}
.zcl-btn.quiet{border-color:transparent;background:transparent;color:var(--link)}
.zcl-btn.quiet:hover{background:rgba(20,66,123,.08)}
.zcl-btn.danger{color:var(--secondary)}.zcl-btn.danger:hover{background:var(--danger-soft);color:var(--danger)}
.zcl-btn:disabled{opacity:.5;cursor:default}
.zcl-seg{align-self:flex-start;display:flex;gap:4px;padding:4px;border-radius:12px;background:light-dark(#E9ECF2,var(--canvas-mute))}
.zcl-seg button{display:inline-flex;align-items:center;gap:7px;min-height:38px;border:0;border-radius:9px;padding:6px 14px;background:transparent;font:650 15px/1.2 var(--font-sans);color:var(--label);cursor:pointer}
.zcl-seg button[aria-pressed=true]{background:var(--surface);color:var(--link);box-shadow:0 1px 2px rgba(21,25,38,.12)}

.zcl-enq{display:grid;grid-template-columns:minmax(170px,240px) minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--row-divider)}
.zcl-enq:last-child{border-bottom:0}
.zcl-enq p{margin:0;font-size:15px;line-height:1.5;color:light-dark(#2E323B,var(--ink));display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.zcl-enq .acts{display:flex;gap:4px}
.zcl-name{font-size:16px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.zcl-sub{font-size:14px;color:var(--secondary);line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zcl-hint{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--secondary);line-height:1.5}

.zcl-main{display:grid;grid-template-columns:300px minmax(0,1fr);gap:16px;align-items:start}
.zcl-tools{display:flex;flex-direction:column;gap:10px;padding:12px;border-bottom:1px solid var(--divider)}
.zcl-search{position:relative}
.zcl-search .material-symbols-outlined{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--ink-mute);pointer-events:none}
.zcl input,.zcl select,.zcl textarea{border:1px solid light-dark(#D3D9E3,var(--border-control));border-radius:9px;min-height:42px;padding:8px 11px;font:400 16px/1.45 var(--font-sans);color:var(--ink);background:var(--surface);outline:none;width:100%;min-width:0}
.zcl input:focus,.zcl select:focus,.zcl textarea:focus{border-color:var(--link);box-shadow:0 0 0 3px rgba(20,66,123,.12)}
.zcl textarea{resize:vertical;min-height:76px}
.zcl .zcl-search input{padding-left:38px}
.zcl ::placeholder{color:var(--caption)}
.zcl-chips{display:flex;gap:5px}
.zcl-chip{display:inline-flex;align-items:center;border:1px solid light-dark(#E2E5EC,var(--border-control));background:var(--surface);border-radius:999px;min-height:34px;padding:5px 10px;font:650 14px/1.2 var(--font-sans);color:var(--label);cursor:pointer;white-space:nowrap}
.zcl-find{display:flex;gap:8px}
.zcl-find .zcl-search{flex:1;min-width:0}
.zcl-tune{padding:8px 10px}
.zcl-chip:hover{border-color:var(--link);color:var(--link)}
.zcl-chip.is-on{background:var(--primary);border-color:var(--primary);color:#fff}
.zcl-chip b{font-variant-numeric:tabular-nums;font-weight:600;opacity:.8;margin-left:4px}
.zcl-list{max-height:760px;overflow-y:auto}
.zcl-row{width:100%;border:0;border-bottom:1px solid var(--row-divider);background:var(--surface);text-align:left;padding:13px 14px;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:4px;font-family:inherit;color:inherit}
.zcl-row>*{max-width:100%}
.zcl-row:last-child{border-bottom:0}
.zcl-row:hover{background:var(--surface-hover)}
.zcl-row.is-on{background:var(--selected)}
.zcl-row:focus-visible{outline-offset:-2px!important}
.zcl-tag{font-size:13px;font-weight:700;border-radius:7px;padding:2px 8px;white-space:nowrap}
.zcl-tag.line{border:1px solid light-dark(#E2E5EC,var(--border-control));background:var(--surface);color:var(--secondary)}
.zcl-due{font-size:14px;font-weight:700;color:var(--danger)}
.zcl-empty{padding:40px 22px;text-align:center;color:var(--secondary);font-size:16px;line-height:1.6}
.zcl-empty h3{margin:0 0 4px;font-size:18px;color:var(--ink)}
.zcl-empty .zcl-btn{margin-top:14px}
.zcl-filters{display:grid;grid-template-columns:1fr 1fr;gap:10px}

.zcl-dh{display:flex;align-items:flex-start;flex-wrap:wrap;gap:12px;padding:22px 24px 0}
.zcl-dh .who{flex:1 1 240px;min-width:0}
.zcl-dh h2{margin:0;font-size:26px;line-height:1.2;font-weight:780;letter-spacing:-.02em;overflow-wrap:anywhere}
.zcl-dh p{margin:3px 0 0;color:var(--secondary)}
.zcl-dh .zcl-tag{font-size:14px;padding:6px 12px;border-radius:999px}
.zcl-back{display:none}
.zcl-db{padding:18px 24px 24px;display:flex;flex-direction:column;gap:24px}
.zcl-sh{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px;margin-bottom:6px}
.zcl-sh h3{margin:0;font-size:18px;font-weight:760}
.zcl-sh .zcl-edit{margin-right:-14px}
.zcl-step{border-radius:12px;padding:12px 20px 18px;background:var(--wine-tint)}
.zcl-step.us{background:light-dark(#FCF0DC,var(--warn-soft))}.zcl-step.off,.zcl-step.none{background:light-dark(#F1F3F6,var(--canvas-alt))}
.zcl-step .zcl-sh .zcl-edit{margin-right:-8px}
.zcl-step .what{margin:0;font-size:18px;line-height:1.5;font-weight:600;max-width:62ch;overflow-wrap:anywhere;white-space:pre-wrap}
.zcl-step ul{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 22px;font-size:15px;color:light-dark(#3C414C,var(--ink-soft))}
.zcl-step li{display:flex;align-items:center;gap:7px}
.zcl-step li.hot{color:light-dark(#A51D30,var(--danger));font-weight:700}
.zcl-step .ask{margin:12px 0 0;font-size:15px;color:light-dark(#6E4710,var(--warn));max-width:62ch}
.zcl-dl{margin:0;display:flex;flex-direction:column;gap:12px}
.zcl-dl>div{display:grid;grid-template-columns:130px minmax(0,1fr);gap:16px}
.zcl-dl dt{font-size:14px;line-height:24px;color:var(--secondary)}
.zcl-dl dd{margin:0;overflow-wrap:anywhere}
.zcl-hintline{display:block;font-size:14px;color:var(--secondary)}
.zcl-none{color:light-dark(#8A5A12,var(--warn))}
.zcl-contact{display:flex;flex-wrap:wrap;gap:4px 18px}
.zcl-contact a{color:var(--link);text-underline-offset:3px}
.zcl-folds details{border-top:1px solid var(--border-card);padding:4px 0}
.zcl-folds details[open]{padding-bottom:20px}
.zcl-folds summary{display:flex;align-items:center;gap:10px;min-height:52px;font-size:17px;font-weight:720;color:var(--link);cursor:pointer;list-style:none}
.zcl-folds summary::-webkit-details-marker{display:none}
.zcl-folds summary::after{content:'expand_more';font-family:'Material Symbols Outlined';font-size:22px;font-weight:400;font-feature-settings:'liga';margin-left:auto}
.zcl-folds details[open]>summary::after{content:'expand_less'}
.zcl-folds summary .v{font-size:15px;font-weight:500;color:var(--secondary)}
.zcl-folds h4{margin:18px 0 10px;font-size:16px;font-weight:720}
.zcl-folds h4:first-child{margin-top:4px}
.zcl-sum{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;margin:14px 0;min-height:40px}
.zcl-ff{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:16px}
.zcl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}
.zcl-modal .zcl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.zcl-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--label);min-width:0}
.zcl-f.full{grid-column:1/-1}
.zcl-f .cur{font-weight:600;color:light-dark(#74501C,var(--warn))}
.zcl-add{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.zcl-msg{padding:12px 0;border-top:1px solid var(--row-divider)}
.zcl-add+.zcl-msg{border-top:0}
.zcl-msg p{margin:3px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;max-width:70ch}
.zcl-chg{list-style:none;margin:3px 0 0;padding:0;overflow-wrap:anywhere}
.zcl-df{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 24px;border-top:1px solid var(--divider);font-size:14px;color:var(--secondary)}
.zcl-quote{margin:4px 0 0;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;max-width:70ch}
.zcl-meta{margin:0;font-size:14px;line-height:1.6;color:var(--secondary);overflow-wrap:anywhere}
.zcl-meta+.zcl-btn{margin:10px 0}

.zcl-bg{position:fixed;inset:0;z-index:135;background:rgba(16,18,26,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.zcl-modal{width:min(660px,100%);max-height:92vh;overflow-y:auto;background:var(--surface);border-radius:18px;box-shadow:0 28px 72px rgba(16,18,26,.28)}
.zcl-modal .zcl-h h2{font-size:18px}
.zcl-modal .zcl-h .zcl-btn{margin-left:auto;padding:6px 10px}
.zcl-mb{padding:16px 20px;display:flex;flex-direction:column;gap:16px}
.zcl-mb textarea.paste{min-height:120px}
.zcl-mf{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:12px 20px 16px;border-top:1px solid var(--divider)}
.zcl-match,.zcl-warn{display:flex;flex-direction:column;align-items:flex-start;gap:6px;border-radius:10px;padding:12px 14px;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.zcl-match{background:var(--wine-tint);color:var(--link)}
.zcl-warn{background:var(--pending);color:light-dark(#6E4710,var(--warn))}
.zcl-warn.bad{background:light-dark(#FBE6E8,var(--danger-soft));color:light-dark(#8C1D2C,var(--danger))}
.zcl-warn+.zcl-warn{margin-top:-14px}
.zcl-dl+.zcl-warn{margin-top:14px}
.zcl-link{border:0;background:none;padding:0;font:700 15px/1.5 var(--font-sans);color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:left}
.zcl-tools .zcl-link{color:var(--link)}
.zcl input:disabled,.zcl select:disabled{background:light-dark(#F5F6F9,var(--paper-warm));color:var(--secondary);cursor:not-allowed}

@media(max-width:1080px){
  .zcl-main{grid-template-columns:1fr}
  .zcl-main.has-open .zcl-left{display:none}
  .zcl-main:not(.has-open) .zcl-right{display:none}
  .zcl-back{display:inline-flex;margin-left:-14px}
  .zcl-dh .zcl-back{flex:0 0 100%}
  .zcl-list{max-height:none}
}
@media(max-width:740px){
  .zcl-enq{grid-template-columns:1fr;gap:8px}
  .zcl-h{flex-wrap:wrap}
  .zcl-btn,.zcl-chip{min-height:44px}
  .zcl-dh{padding:14px 16px 0}.zcl-db{padding:16px}.zcl-df{padding:10px 16px}
  .zcl-step{padding:10px 16px 16px}
  .zcl-dl>div{grid-template-columns:1fr;gap:0}
  .zcl-grid{grid-template-columns:1fr 1fr}
}
@media(max-width:420px){.zcl .zcl-grid{grid-template-columns:1fr}}
`;

/** /klienti/kalendar shares the address slot of an open enquiry. */
export const CALENDAR = 'kalendar';
interface PanelProps { role: Role; openId: string; onOpen: (id: string) => void; onNotify: Notify; onAttention: (n: number) => void }

/**
 * LeadsPanel — "Klienti": the record of enquiries, for the admin and for Karla
 * (role lead_agent). Edits are saved with a button and the record's version; when
 * someone else was faster, the current version loads and nothing is overwritten.
 */
export const LeadsPanel = React.forwardRef<LeadsHandle, PanelProps>(function LeadsPanel({ role, openId: address, onOpen, onNotify, onAttention }, ref) {
  const calendar = address === CALENDAR;
  const openId = calendar ? '' : address;
  const isAdmin = role === 'admin';
  const [leads, setLeads] = React.useState<LeadSummary[]>([]);
  const [handled, setHandled] = React.useState<string[]>([]);
  const [state, setState] = React.useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = React.useState('');
  const [local, setLocal] = React.useState(false);
  const [forms, setForms] = React.useState<{ configured: boolean; sample?: boolean; error?: string; enquiries: Enquiry[] } | null>(null);
  const [view, setView] = React.useState<ViewKey>('all');
  const [query, setQuery] = React.useState('');
  const [filters, setFilters] = React.useState({ status: '', language: '', from: '', to: '' });
  const [showFilters, setShowFilters] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [importing, setImporting] = React.useState('');
  const dirty = React.useRef(false);

  const load = React.useCallback(() => {
    setState('loading');
    fetchLeads().then((d) => { setLeads(d.leads); setHandled(d.handled); setLocal(!!d.local); setState('ready'); })
      .catch((e) => { setError(errText(e)); setState('error'); });
    fetchEnquiries().then(setForms).catch((e) => setForms({ configured: true, error: errText(e), enquiries: [] }));
  }, []);
  React.useEffect(load, [load]);
  React.useEffect(() => { if (state === 'ready') onAttention(leads.filter((l) => attention(l)).length); }, [state, leads, onAttention]);

  /** Puts a record the server returned into the list. */
  const upsert = React.useCallback((l: Lead) => setLeads((list) => (list.some((x) => x.id === l.id) ? list.map((x) => (x.id === l.id ? l : x)) : [l, ...list])), []);

  const create = async (lead: NewLead): Promise<boolean> => {
    try {
      const r = await createLead(lead);
      upsert(r.lead);
      if (lead.source === 'web' && lead.externalId) setHandled((h) => [...h, lead.externalId!]);
      onNotify(r.created ? `Uloženo: ${leadName(r.lead)}.` : `${leadName(r.lead)} už v evidenci je.`);
      onOpen(r.lead.id);
      return true;
    } catch (e) { onNotify(`Neuloženo. ${errText(e)}`, true); return false; }
  };
  const importEnquiry = async (e: Enquiry) => { setImporting(e.id); await create(leadFromEnquiry(e)); setImporting(''); };
  const hide = async (id: string) => {
    try { await dismissEnquiry(id); setHandled((h) => [...h, id]); } catch (e) { onNotify(`Neuloženo. ${errText(e)}`, true); }
  };

  React.useImperativeHandle(ref, () => ({
    dirty: () => dirty.current,
    openNew: () => { if (state === 'ready') setAdding(true); else onNotify('Poptávky nejsou načtené.', true); },
    exportCsv: async () => {
      try {
        const { csv } = await exportLeads();
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const el = document.createElement('a');
        el.href = url; el.download = `zuzapragtour-poptavky-${todayIso()}.csv`; el.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      } catch (e) { onNotify(errText(e), true); }
    },
  }), [onNotify, state]);

  const inbox = (forms?.enquiries || []).filter((e) => !handled.includes(e.id));
  const q = query.trim().toLowerCase();
  const passes = (l: LeadSummary) => {
    if (q) {
      const dates = [l.preferredDateFrom, l.preferredDateTo, l.confirmedDateTime?.slice(0, 10)].flatMap((d) => (d ? [d, formatDateCz(d), formatDateCz(d).replace(/ /g, '')] : []));
      if (![l.contactName, l.contactEmail, l.contactPhone, l.organization, l.tourType, ...dates].join(' ').toLowerCase().includes(q)) return false;
    }
    if (filters.status && l.status !== filters.status) return false;
    if (filters.language && l.language !== filters.language) return false;
    if (filters.from || filters.to) {
      const a = l.confirmedDateTime?.slice(0, 10) || l.preferredDateFrom;
      const b = l.confirmedDateTime?.slice(0, 10) || l.preferredDateTo || a;
      if (!a || !b || (filters.from && b < filters.from) || (filters.to && a > filters.to)) return false;
    }
    return true;
  };
  // Needs attention first, then our turn, the guest's turn, confirmed, closed.
  const rank = (l: LeadSummary) => (isClosed(l) ? 3 : turn(l) === 'us' ? 0 : turn(l) === 'client' ? 1 : 2);
  const shown = leads.filter((l) => VIEWS.find((v) => v.key === view)!.test(l) && passes(l))
    .sort((a, b) => Number(!!attention(b)) - Number(!!attention(a)) || rank(a) - rank(b) || b.receivedAt.localeCompare(a.receivedAt));
  const activeFilters = Object.values(filters).filter(Boolean).length + (VIEWS.findIndex((v) => v.key === view) > 2 ? 1 : 0);
  const set = (k: keyof typeof filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className={`zcl ${openId ? 'has-open' : ''}`}>
      <style>{CSS}</style>

      <div className="zcl-seg" role="group" aria-label="Zobrazení">
        <button type="button" aria-pressed={!calendar} onClick={() => { if (calendar) onOpen(''); }}><Icon name="list" />Poptávky</button>
        <button type="button" aria-pressed={calendar} onClick={() => { if (!calendar) onOpen(CALENDAR); }}><Icon name="calendar_month" />Kalendář</button>
      </div>

      {state === 'ready' && !address && inbox.length > 0 && (
        <section className="zcl-card zcl-inbox">
          <div className="zcl-h">
            <h2>Nové z formuláře</h2><span className="n">{inbox.length}</span>
            {forms?.sample && <span className="hint">Ukázkové poptávky, ostré se načtou až na Netlify</span>}
          </div>
          {inbox.map((e) => (
            <div className="zcl-enq" key={e.id}>
              <div style={{ minWidth: 0 }}>
                <div className="zcl-name">{e.name || e.email}</div>
                <div className="zcl-sub">{day(e.at)}{e.tour ? ` · ${e.tour}` : ''}</div>
              </div>
              <p title={e.message}>{e.message || 'Bez zprávy'}</p>
              <div className="acts">
                {isAdmin && <button type="button" className="zcl-btn quiet" onClick={() => hide(e.id)}>Skrýt</button>}
                <button type="button" className="zcl-btn" disabled={importing === e.id} onClick={() => importEnquiry(e)}><Icon name="add" />Do evidence</button>
              </div>
            </div>
          ))}
        </section>
      )}
      {forms?.error && !address && <div className="zcl-hint"><Icon name="info" />Poptávky z formuláře se teď nenačetly.{isAdmin && ' Proč, najdeš v Nastavení.'}</div>}

      {state === 'error' ? (
        <div className="zcl-card zcl-empty" role="alert">
          <h3>Poptávky se nenačetly</h3>{error}<br />
          <button type="button" className="zcl-btn" onClick={load}><Icon name="refresh" />Zkusit znovu</button>
        </div>
      ) : state === 'loading' ? (
        <div className="zcl-card zcl-empty">Načítám poptávky…</div>
      ) : calendar ? (
        <LeadsCalendar leads={leads} onOpen={onOpen} />
      ) : leads.length === 0 && !openId ? (
        <div className="zcl-card zcl-empty">
          <h3>Zatím tu není žádná poptávka</h3>
          Vlož zprávu z e-mailu nebo WhatsAppu a jméno, e-mail a telefon se vyplní samy.<br />
          <button type="button" className="zcl-btn primary" onClick={() => setAdding(true)}><Icon name="person_add" />Přidat první poptávku</button>
        </div>
      ) : (
        <div className={`zcl-main ${openId ? 'has-open' : ''}`}>
          <section className="zcl-card zcl-left" aria-label="Seznam poptávek">
            <div className="zcl-tools">
              <div className="zcl-find"><div className="zcl-search"><Icon name="search" /><input type="search" aria-label="Hledat v poptávkách" placeholder="Jméno nebo termín" value={query} onChange={(e) => setQuery(e.target.value)} /></div><button type="button" className="zcl-btn zcl-tune" aria-expanded={showFilters} aria-label="Filtry" title="Filtry" onClick={() => setShowFilters((x) => !x)}><Icon name="tune" />{activeFilters > 0 && <b>{activeFilters}</b>}</button></div>
              <div className="zcl-chips">
                {VIEWS.slice(0, 3).map((v) => (
                  <button type="button" key={v.key} aria-pressed={view === v.key} className={`zcl-chip ${view === v.key ? 'is-on' : ''}`} onClick={() => setView(v.key)}>
                    {v.label}<b>{leads.filter(v.test).length}</b>
                  </button>
                ))}
              </div>
              {showFilters && (
                <div className="zcl-filters">
                  <label className="zcl-f full">Přehled<select value={view} onChange={(e) => setView(e.target.value as ViewKey)}>{VIEWS.map((v) => <option key={v.key} value={v.key}>{v.label} ({leads.filter(v.test).length})</option>)}</select></label>
                  <label className="zcl-f">Stav<select value={filters.status} onChange={set('status')}><option value="">Všechny</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}</select></label>
                  <label className="zcl-f">Jazyk<select value={filters.language} onChange={set('language')}><option value="">Všechny</option>{Object.entries(LANG_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  <label className="zcl-f">Termín od<input type="date" value={filters.from} onChange={set('from')} /></label>
                  <label className="zcl-f">Termín do<input type="date" value={filters.to} onChange={set('to')} /></label>
                </div>
              )}
              {openId && inbox.length > 0 && <button type="button" className="zcl-link" onClick={() => onOpen('')}>Nové z formuláře: {inbox.length}</button>}
            </div>
            <div className="zcl-list">
              {shown.length === 0 && <div className="zcl-empty">Tady teď nic není.</div>}
              {shown.map((l) => (
                <button type="button" key={l.id} className={`zcl-row ${l.id === openId ? 'is-on' : ''}`} aria-current={l.id === openId || undefined} onClick={() => { if (l.id !== openId) onOpen(l.id); }}>
                  <span className="zcl-name">{leadName(l)}</span>
                  <Tag l={l} />
                  <span className="zcl-sub">{l.nextAction || l.organization || l.tourType || l.contactEmail || l.contactPhone}</span>
                  {attention(l) ? <span className="zcl-due">{attentionText(l)}</span> : <span className="zcl-sub">{l.nextFollowUpAt && !isClosed(l) ? `Ozvat se ${formatDateCz(l.nextFollowUpAt)}` : l.status === 'confirmed' && l.confirmedDateTime ? `Prohlídka ${show('confirmedDateTime', l.confirmedDateTime, leads)}` : `Přijato ${day(l.receivedAt)}`}</span>}
                </button>
              ))}
            </div>
          </section>
          <section className="zcl-card zcl-right" aria-label="Detail poptávky">
            {openId
              ? <LeadDetail key={openId} id={openId} role={role} leads={leads} dirty={dirty} onOpen={onOpen} onNotify={onNotify} onChange={upsert}
                  onDeleted={() => { setLeads((l) => l.filter((x) => x.id !== openId)); onOpen(''); }} />
              : <div className="zcl-empty">Vyber poptávku ze seznamu.</div>}
          </section>
        </div>
      )}

      {local && <div className="zcl-hint"><Icon name="info" />Lokální verze: poptávky se ukládají jen na tomto počítači, do ostrého adminu se nepřenesou.</div>}
      {adding && <AddDialog leads={leads} onClose={() => setAdding(false)} onCreate={create}
        onAppend={async (id, note) => {
          try { upsert((await addNote(id, note)).lead); onNotify('Zpráva je v časové ose.'); onOpen(id); return true; } catch (e) { onNotify(`Neuloženo. ${errText(e)}`, true); return false; }
        }} />}
    </div>
  );
});

const BLANK = { contactName: '', contactEmail: '', contactPhone: '', organization: '', language: '', source: 'email', received: '', tourType: '', preferredDateFrom: '', preferredDateTo: '', groupTotal: '', sourceReference: '' };
type FormKey = keyof typeof BLANK;

function AddDialog({ leads, onClose, onCreate, onAppend }: {
  leads: LeadSummary[]; onClose: () => void;
  onCreate: (l: NewLead) => Promise<boolean>; onAppend: (id: string, note: string) => Promise<boolean>;
}) {
  const [f, setF] = React.useState({ ...BLANK, received: todayIso() });
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const touched = React.useRef(new Set<string>()); // typed by hand: a later paste must not replace it

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const bind = (k: FormKey) => ({
    name: k, value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { touched.current.add(k); setError(''); setF((x) => ({ ...x, [k]: e.target.value })); },
  });
  const onText = (v: string) => {
    setText(v); setError('');
    const p = parseMessage(v);
    const found: Partial<Record<FormKey, string>> = { contactName: p.name, contactEmail: p.email, contactPhone: p.phone, language: p.lang || '', source: p.channel === 'whatsapp' ? 'manual' : 'email' };
    setF((x) => ({ ...x, ...Object.fromEntries(Object.entries(found).filter(([k]) => !touched.current.has(k))) }));
  };

  const or = (v: string) => v.trim() || null;
  const lead: NewLead = {
    source: f.source as LeadSource, message: or(text),
    // Only the day is known unless it is today.
    receivedAt: f.received && f.received !== todayIso() ? new Date(f.received + 'T12:00').toISOString() : undefined,
    contactName: or(f.contactName), contactEmail: or(f.contactEmail), contactPhone: or(f.contactPhone), organization: or(f.organization),
    language: (f.language || null) as LeadFields['language'], tourType: or(f.tourType),
    preferredDateFrom: or(f.preferredDateFrom), preferredDateTo: or(f.preferredDateTo),
    groupTotal: f.groupTotal === '' ? null : Number(f.groupTotal), sourceReference: or(f.sourceReference),
  };
  const same = findSame(leads, lead);
  const conflicts = termConflicts(leads, lead);

  const run = async (job: () => Promise<boolean>) => {
    if (busy) return;
    setBusy(true);
    const ok = await job();
    setBusy(false);
    if (ok) onClose();
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead.contactName && !lead.contactEmail && !lead.contactPhone) { setError('Vyplň aspoň jméno, e-mail nebo telefon.'); return; }
    if (lead.preferredDateTo && (!lead.preferredDateFrom || lead.preferredDateTo < lead.preferredDateFrom)) { setError('Konec termínu je dřív než začátek.'); return; }
    run(() => onCreate(lead));
  };

  return (
    <div className="zcl-bg" onMouseDown={(e) => { if (e.target === e.currentTarget && !text && !touched.current.size) onClose(); }}>
      <form className="zcl-modal" role="dialog" aria-modal="true" aria-labelledby="zcl-add-title" onSubmit={submit}>
        <div className="zcl-h">
          <h2 id="zcl-add-title">Přidat poptávku</h2>
          <button type="button" className="zcl-btn quiet" onClick={onClose} aria-label="Zavřít"><Icon name="close" /></button>
        </div>
        <div className="zcl-mb">
          <label className="zcl-f">Zpráva z e-mailu nebo WhatsAppu
            <textarea className="paste" autoFocus value={text} maxLength={20000} onChange={(e) => onText(e.target.value)} placeholder="Vlož celou zprávu i s podpisem. Kontakt se vyplní sám." />
          </label>
          {same.length > 0 && (
            <div className="zcl-match" role="status">
              Tenhle kontakt už v evidenci je.
              {same.slice(0, 3).map((s) => (
                <button type="button" className="zcl-link" key={s.id} disabled={busy || !text.trim()} onClick={() => run(() => onAppend(s.id, text.trim()))}>
                  Přidat zprávu k: {leadName(s)}, {day(s.receivedAt)}, {STATUS_META[s.status].label}
                </button>
              ))}
            </div>
          )}
          <div className="zcl-grid">
            <label className="zcl-f">Jméno<input {...bind('contactName')} /></label>
            <label className="zcl-f">Organizace<input {...bind('organization')} /></label>
            <label className="zcl-f">E-mail<input type="email" {...bind('contactEmail')} /></label>
            <label className="zcl-f">Telefon<input type="tel" {...bind('contactPhone')} /></label>
            <label className="zcl-f">Požadovaný termín od<input type="date" {...bind('preferredDateFrom')} /></label>
            <label className="zcl-f">Požadovaný termín do<input type="date" {...bind('preferredDateTo')} /></label>
            <label className="zcl-f">Prohlídka<input {...bind('tourType')} /></label>
            <label className="zcl-f">Osob celkem<input type="number" min={0} max={999} step={1} {...bind('groupTotal')} /></label>
            <label className="zcl-f">Odkud<select {...bind('source')}><option value="email">{SOURCE_LABEL.email}</option><option value="manual">{SOURCE_LABEL.manual}</option></select></label>
            <label className="zcl-f">Jazyk<select {...bind('language')}><option value="">Neznámý</option>{Object.entries(LANG_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="zcl-f">Přijato<input type="date" max={todayIso()} {...bind('received')} /></label>
            <label className="zcl-f">Odkaz na zprávu<input {...bind('sourceReference')} /></label>
          </div>
          {[...doubts(lead), ...conflicts.map((c) => `Na tenhle termín už je potvrzená skupina: ${leadName(c)}, ${show('confirmedDateTime', c.confirmedDateTime, leads)}.`)].map((d) => <div className="zcl-warn" key={d} role="status">{d}</div>)}
          {error && <div className="zcl-due" role="alert">{error}</div>}
        </div>
        <div className="zcl-mf">
          <button type="button" className="zcl-btn quiet" onClick={onClose}>Zrušit</button>
          <button type="submit" className="zcl-btn primary" disabled={busy}>{busy ? 'Ukládá se…' : same.length ? 'Uložit jako novou' : 'Uložit poptávku'}</button>
        </div>
      </form>
    </div>
  );
}

export default LeadsPanel;
