import React from 'react';
import { cleanPhoneForWa, formatDateCz, todayIso } from '../../lib/bookings';
import {
  ADMIN_STATUSES, ApiError, AUTHOR, FIELD_LABEL, LANG_LABEL, SOURCE_LABEL, STATUSES, STATUS_META, VIEWS,
  addNote, createLead, deleteLead, dismissEnquiry, doubts, exportLeads, fetchEnquiries, fetchLead, fetchLeads, findSame,
  isClosed, isDue, leadFromEnquiry, leadName, missing, parseMessage, patchLead, termConflicts,
  type Enquiry, type Lead, type LeadEvent, type LeadFields, type LeadSource, type LeadSummary, type NewLead, type Role, type Status, type ViewKey,
} from '../../lib/leads';

export interface LeadsHandle {
  openNew: () => void;
  exportCsv: () => void;
  /** The open record has unsaved edits. */
  dirty: () => boolean;
}

const CSS = `
.zcl{display:flex;flex-direction:column;gap:16px;font-family:var(--font-sans);color:#17191F}
.zcl *{box-sizing:border-box}
.zcl .material-symbols-outlined{font-size:17px}
.zcl button:focus-visible,.zcl a:focus-visible,.zcl select:focus-visible{outline:2px solid #14427B;outline-offset:2px}
.zcl-card{background:#fff;border:1px solid #E6E8EE;border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);overflow:hidden;min-width:0}
.zcl-h{display:flex;align-items:center;gap:8px;padding:13px 16px;border-bottom:1px solid #ECEEF2}
.zcl-h h2{margin:0;font-size:14px;font-weight:760}
.zcl-h .n{font-size:12px;font-weight:700;color:#8A5F22;background:#FCF5EA;border-radius:999px;padding:2px 8px}
.zcl-h .hint{margin-left:auto;font-size:12px;color:#6F747E}
.zcl-btn{border:1px solid #DDE2EA;background:#fff;border-radius:10px;padding:8px 12px;font:700 12.5px/1.2 var(--font-sans);color:#454954;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap}
.zcl-btn:hover{border-color:#14427B;color:#14427B}
.zcl-btn.primary{border-color:#14427B;background:#14427B;color:#fff}
.zcl-btn.primary:hover{background:#0E315C}
.zcl-btn.quiet{border-color:transparent;background:transparent;color:#626771}
.zcl-btn.quiet:hover{background:#F1F2F6}
.zcl-btn.danger:hover{background:#FDF2F3;color:#B42336}
.zcl-btn:disabled{opacity:.5;cursor:default}

.zcl-enq{display:grid;grid-template-columns:minmax(170px,240px) minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 16px;border-bottom:1px solid #F0F2F5}
.zcl-enq:last-child{border-bottom:0}
.zcl-enq p{margin:0;font-size:13px;line-height:1.5;color:#2E323B;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.zcl-enq .acts{display:flex;gap:4px}
.zcl-name{font-size:13.5px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.zcl-sub{font-size:12px;color:#6F747E;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zcl-hint{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#626771;line-height:1.5}

.zcl-main{display:grid;grid-template-columns:minmax(290px,380px) minmax(0,1fr);gap:16px;align-items:start}
.zcl-tools{display:flex;flex-direction:column;gap:10px;padding:12px;border-bottom:1px solid #ECEEF2}
.zcl-search{position:relative}
.zcl-search .material-symbols-outlined{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#8B909C;pointer-events:none}
.zcl input,.zcl select,.zcl textarea{border:1px solid #DDE2EA;border-radius:9px;padding:8px 10px;font:500 13px/1.45 var(--font-sans);color:#17191F;background:#fff;outline:none;width:100%;min-width:0}
.zcl input:focus,.zcl select:focus,.zcl textarea:focus{border-color:#14427B;box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zcl textarea{resize:vertical;min-height:70px}
.zcl .zcl-search input{padding-left:36px}
.zcl ::placeholder{color:#7B808B}
.zcl-chips{display:flex;flex-wrap:wrap;gap:6px}
.zcl-chip{border:1px solid #E2E5EC;background:#fff;border-radius:999px;padding:5px 10px;font:650 12px/1.2 var(--font-sans);color:#4E5461;cursor:pointer}
.zcl-chip:hover{border-color:#14427B;color:#14427B}
.zcl-chip.is-on{background:#17191F;border-color:#17191F;color:#fff}
.zcl-chip b{font-variant-numeric:tabular-nums;font-weight:600;opacity:.75;margin-left:3px}
.zcl-list{max-height:760px;overflow-y:auto}
.zcl-row{width:100%;border:0;border-bottom:1px solid #F0F2F5;background:#fff;text-align:left;padding:11px 14px;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;font-family:inherit;color:inherit}
.zcl-row:last-child{border-bottom:0}
.zcl-row:hover{background:#FAFBFD}
.zcl-row.is-on{background:#EEF3F9}
.zcl-row:focus-visible{outline-offset:-2px!important}
.zcl-tag{font-size:11px;font-weight:700;border-radius:6px;padding:2px 7px;align-self:start;justify-self:end;white-space:nowrap}
.zcl-due{font-size:12px;font-weight:700;color:#B42336}
.zcl-empty{padding:34px 22px;text-align:center;color:#626771;font-size:13px;line-height:1.6}
.zcl-empty h3{margin:0 0 4px;font-size:15px;color:#17191F}
.zcl-empty .zcl-btn{margin-top:14px}

.zcl-dh{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:16px 20px;border-bottom:1px solid #ECEEF2}
.zcl-dh h2{margin:0;font-size:19px;font-weight:780;letter-spacing:-.02em;overflow-wrap:anywhere}
.zcl-dh .links{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.zcl-back{display:none}
.zcl-db{padding:18px 20px;display:flex;flex-direction:column;gap:20px}
.zcl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.zcl-modal .zcl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.zcl-f{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:#626771;min-width:0}
.zcl-f.full{grid-column:1/-1}
.zcl-sec h3{margin:0 0 10px;font-size:13.5px;font-weight:760}
.zcl-add{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.zcl-add .r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}
.zcl-msg{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;padding:11px 0;border-top:1px solid #F0F2F5}
.zcl-msg>.material-symbols-outlined{color:#14427B;margin-top:1px}
.zcl-msg p{margin:3px 0 0;font-size:13px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;max-width:75ch}
.zcl-df{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 20px;border-top:1px solid #ECEEF2;font-size:12px;color:#6F747E}

.zcl-bg{position:fixed;inset:0;z-index:135;background:rgba(16,18,26,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.zcl-modal{width:min(620px,100%);max-height:92vh;overflow-y:auto;background:#fff;border-radius:18px;box-shadow:0 28px 72px rgba(16,18,26,.28)}
.zcl-modal .zcl-h{padding:16px 20px}
.zcl-modal .zcl-h h2{font-size:17px}
.zcl-modal .zcl-h .zcl-btn{margin-left:auto;padding:6px}
.zcl-mb{padding:16px 20px;display:flex;flex-direction:column;gap:16px}
.zcl-mb textarea.paste{min-height:120px}
.zcl-match{background:#E8EEF6;color:#14427B;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5}
.zcl-mf{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px 16px;border-top:1px solid #ECEEF2}

.zcl-dh .zcl-tag{align-self:center}
.zcl-tag.line{border:1px solid #E2E5EC;background:#fff;color:#5B606A}
.zcl-filters{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.zcl-filters .zcl-f{font-size:11.5px}
.zcl-warn{background:#FCF5EA;color:#74501C;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.55;overflow-wrap:anywhere}
.zcl-warn+.zcl-warn{margin-top:-10px}
.zcl-match,.zcl-warn{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.zcl-link{border:0;background:none;padding:0;font:700 13px/1.5 var(--font-sans);color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:left}
.zcl-miss{margin:0;font-size:13px;color:#626771}
.zcl-quote{margin:0;font-size:13.5px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;max-width:75ch}
.zcl-meta{margin:8px 0 0;font-size:12px;line-height:1.6;color:#6F747E;overflow-wrap:anywhere}
.zcl-f .cur{font-weight:600;color:#74501C}
.zcl input:disabled,.zcl select:disabled{background:#F5F6F9;color:#5B606A;cursor:not-allowed}
.zcl-save{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:8px;padding:12px 20px;background:#fff;border-top:1px solid #DDE2EA;border-radius:0 0 14px 14px}
.zcl-save .st{order:3;margin-left:4px;font-size:13px;font-weight:650;color:#5B606A}
.zcl-right{overflow:visible}
.zcl-chg{list-style:none;margin:3px 0 0;padding:0;font-size:13px;line-height:1.55;overflow-wrap:anywhere}

@media(max-width:1080px){
  .zcl.has-open .zcl-inbox{display:none}
  .zcl-main{grid-template-columns:1fr}
  .zcl-main.has-open .zcl-left{display:none}
  .zcl-main:not(.has-open) .zcl-right{display:none}
  .zcl-back{display:inline-flex}
  .zcl-list{max-height:none}
}
@media(max-width:900px){.zcl-save{bottom:calc(84px + env(safe-area-inset-bottom))}}
@media(max-width:740px){
  .zcl-enq{grid-template-columns:1fr;gap:8px}
  .zcl-h{flex-wrap:wrap}
  .zcl-dh .links{margin-left:0;width:100%}
  .zcl input,.zcl select,.zcl textarea{font-size:16px}
  .zcl-btn,.zcl-chip{min-height:40px}
}
`;

const Icon = ({ name }: { name: string }) => <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;
const day = (iso: string) => new Date(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
const dayTime = (iso: string) => new Date(iso).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const errText = (e: unknown) => (e instanceof Error ? e.message : 'Neznámá chyba.');
const Tag = ({ l }: { l: LeadSummary }) => (l.duplicateOf
  ? <span className="zcl-tag line">Duplicita</span>
  : <span className="zcl-tag" style={{ background: STATUS_META[l.status].bg, color: STATUS_META[l.status].fg }}>{STATUS_META[l.status].label}</span>);

/** A field value as people read it, in the timeline and in conflicts. */
function show(k: string, v: unknown, leads: LeadSummary[]): string {
  if (v === null || v === undefined || v === '') return 'nevyplněno';
  if (k === 'status') return STATUS_META[v as Status]?.label || String(v);
  if (k === 'language') return LANG_LABEL[v as 'de'] || String(v);
  if (k === 'duplicateOf') { const l = leads.find((x) => x.id === v); return l ? leadName(l) : 'smazaná poptávka'; }
  if (k === 'confirmedDateTime') return `${formatDateCz(String(v).slice(0, 10))} v ${String(v).slice(11)}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return formatDateCz(String(v));
  return String(v);
}

type Notify = (msg: string, err?: boolean) => void;
interface PanelProps { role: Role; openId: string; onOpen: (id: string) => void; onNotify: Notify }

/**
 * LeadsPanel — "Klienti": the record of enquiries, for the admin and for Karla
 * (role lead_agent). Edits are saved with a button and the record's version; when
 * someone else was faster, the current version loads and nothing is overwritten.
 */
export const LeadsPanel = React.forwardRef<LeadsHandle, PanelProps>(function LeadsPanel({ role, openId, onOpen, onNotify }, ref) {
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
  const shown = leads.filter((l) => VIEWS.find((v) => v.key === view)!.test(l) && passes(l))
    .sort((a, b) => Number(isDue(b)) - Number(isDue(a)) || Number(isClosed(a)) - Number(isClosed(b)) || b.receivedAt.localeCompare(a.receivedAt));
  const activeFilters = Object.values(filters).filter(Boolean).length;
  const set = (k: keyof typeof filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className={`zcl ${openId ? 'has-open' : ''}`}>
      <style>{CSS}</style>

      {state === 'ready' && inbox.length > 0 && (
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
      {forms && (!forms.configured || forms.error) && (
        <div className="zcl-hint zcl-inbox"><Icon name="info" />
          {forms.error ? `Poptávky z formuláře se nenačetly. ${forms.error}` : 'Poptávky z formuláře se sem začnou načítat, až bude na Netlify nastavený FORMS_API_TOKEN.'}
        </div>
      )}

      {state === 'error' ? (
        <div className="zcl-card zcl-empty" role="alert">
          <h3>Poptávky se nenačetly</h3>{error}<br />
          <button type="button" className="zcl-btn" onClick={load}><Icon name="refresh" />Zkusit znovu</button>
        </div>
      ) : state === 'loading' ? (
        <div className="zcl-card zcl-empty">Načítám poptávky…</div>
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
              <div className="zcl-search"><Icon name="search" /><input type="search" aria-label="Hledat v poptávkách" placeholder="Jméno, e-mail, organizace, termín" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
              <div className="zcl-chips">
                {VIEWS.map((v) => (
                  <button type="button" key={v.key} aria-pressed={view === v.key} className={`zcl-chip ${view === v.key ? 'is-on' : ''}`} onClick={() => setView(v.key)}>
                    {v.label}<b>{leads.filter(v.test).length}</b>
                  </button>
                ))}
                <button type="button" className="zcl-chip" aria-expanded={showFilters} onClick={() => setShowFilters((x) => !x)}>Filtry{activeFilters > 0 && <b>{activeFilters}</b>}</button>
              </div>
              {showFilters && (
                <div className="zcl-filters">
                  <label className="zcl-f">Stav<select value={filters.status} onChange={set('status')}><option value="">Všechny</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}</select></label>
                  <label className="zcl-f">Jazyk<select value={filters.language} onChange={set('language')}><option value="">Všechny</option>{Object.entries(LANG_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  <label className="zcl-f">Termín od<input type="date" value={filters.from} onChange={set('from')} /></label>
                  <label className="zcl-f">Termín do<input type="date" value={filters.to} onChange={set('to')} /></label>
                </div>
              )}
            </div>
            <div className="zcl-list">
              {shown.length === 0 && <div className="zcl-empty">Tady teď nic není.</div>}
              {shown.map((l) => (
                <button type="button" key={l.id} className={`zcl-row ${l.id === openId ? 'is-on' : ''}`} aria-current={l.id === openId || undefined} onClick={() => { if (l.id !== openId) onOpen(l.id); }}>
                  <span className="zcl-name">{leadName(l)}</span>
                  <Tag l={l} />
                  <span className="zcl-sub">{l.organization || l.tourType || l.contactEmail || l.contactPhone}</span>
                  {isDue(l) ? <span className="zcl-due">Ozvat se {formatDateCz(l.nextFollowUpAt!)}</span> : <span className="zcl-sub">{day(l.receivedAt)}</span>}
                </button>
              ))}
            </div>
          </section>
          <section className="zcl-card zcl-right" aria-label="Detail poptávky">
            {openId
              ? <Detail key={openId} id={openId} role={role} leads={leads} dirty={dirty} onOpen={onOpen} onNotify={onNotify} onChange={upsert}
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

interface DetailProps {
  id: string; role: Role; leads: LeadSummary[]; dirty: React.RefObject<boolean>;
  onOpen: (id: string) => void; onNotify: Notify; onChange: (l: Lead) => void; onDeleted: () => void;
}

function Detail({ id, role, leads, dirty, onOpen, onNotify, onChange, onDeleted }: DetailProps) {
  const isAdmin = role === 'admin';
  const [lead, setLead] = React.useState<Lead | null>(null);
  const [error, setError] = React.useState('');
  const [edits, setEdits] = React.useState<Partial<LeadFields>>({});
  const [reason, setReason] = React.useState('');
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [saveError, setSaveError] = React.useState('');
  const [clash, setClash] = React.useState<string[] | null>(null); // fields changed on both sides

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
  const edit = <K extends keyof LeadFields>(k: K, v: LeadFields[K]) => {
    setSaveError('');
    setEdits((e) => {
      const { [k]: _old, ...rest } = e;
      return v === lead[k] ? (rest as Partial<LeadFields>) : { ...e, [k]: v };
    });
  };
  const statusChanged = edits.status !== undefined;
  const statusLocked = !isAdmin && ADMIN_STATUSES.includes(lead.status);

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy || !Object.keys(edits).length) return;
    setBusy(true); setSaveError('');
    try {
      accept((await patchLead(id, lead.version, edits, reason)).lead);
      setEdits({}); setReason(''); setClash(null);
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
  const submitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() || busy) return;
    setBusy(true);
    try { accept((await addNote(id, note)).lead); setNote(''); onNotify('Poznámka je uložená.'); } catch (err) { onNotify(`Neuloženo. ${errText(err)}`, true); }
    setBusy(false);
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
  type TextKey = 'contactName' | 'contactEmail' | 'contactPhone' | 'organization' | 'tourType' | 'nextAction' | 'sourceReference';
  const txt = (k: TextKey, type = 'text', full = false) => wrap(k, <input type={type} name={k} value={now[k] ?? ''} placeholder="Chybí" onChange={(e) => edit(k, e.target.value || null)} />, full);
  const date = (k: 'preferredDateFrom' | 'preferredDateTo' | 'lastContactAt' | 'nextFollowUpAt') => wrap(k, <input type="date" name={k} value={now[k] ?? ''} onChange={(e) => edit(k, e.target.value || null)} />);
  const num = (k: 'groupAdults' | 'groupMinors' | 'groupTotal') => wrap(k, <input type="number" name={k} min={0} max={999} step={1} value={now[k] ?? ''} placeholder="Chybí" onChange={(e) => edit(k, e.target.value === '' ? null : Number(e.target.value))} />);

  const same = findSame(leads, now, id);
  const conflicts = isClosed(now) ? [] : termConflicts(leads, now, id);
  const lacks = missing(now);
  const original = lead.duplicateOf ? leads.find((l) => l.id === lead.duplicateOf) : undefined;
  const phoneIntl = /^\s*(\+|00)/.test(lead.contactPhone || '');

  return (
    <>
      <div className="zcl-dh">
        <button type="button" className="zcl-btn quiet zcl-back" onClick={() => onOpen('')}><Icon name="arrow_back" />Seznam</button>
        <h2>{leadName(lead)}</h2><Tag l={lead} />
        {isAdmin && (
          <div className="links">
            {lead.contactEmail && <a className="zcl-btn" href={`mailto:${encodeURIComponent(lead.contactEmail)}`}><Icon name="mail" />Napsat</a>}
            {phoneIntl && <a className="zcl-btn" href={`https://wa.me/${cleanPhoneForWa(lead.contactPhone!).replace(/^00/, '')}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" />WhatsApp</a>}
            {lead.contactPhone && <a className="zcl-btn" href={`tel:${lead.contactPhone.replace(/[^\d+]/g, '')}`}><Icon name="call" />Zavolat</a>}
          </div>
        )}
      </div>

      <div className="zcl-db">
        {clash && (
          <div className="zcl-warn" role="alert">
            Záznam mezitím změnil někdo jiný, proto se nic neuložilo. Vidíš aktuální verzi.
            {isDirty && ' Tvoje úpravy zůstaly vyplněné. Zkontroluj je a ulož znovu.'}
          </div>
        )}
        {lead.duplicateOf && (
          <div className="zcl-match">Označeno jako duplicita.{original && <button type="button" className="zcl-link" onClick={() => onOpen(original.id)}>Otevřít původní: {leadName(original)}</button>}</div>
        )}
        {doubts(now).map((d) => <div className="zcl-warn" key={d}>{d}</div>)}
        {conflicts.map((c) => (
          <div className="zcl-warn" key={c.id}>Na tenhle termín už je potvrzená skupina: {show('confirmedDateTime', c.confirmedDateTime, leads)}.
            <button type="button" className="zcl-link" onClick={() => onOpen(c.id)}>Otevřít: {leadName(c)}</button></div>
        ))}
        {!lead.duplicateOf && same.length > 0 && (
          <div className="zcl-match">Stejný e-mail nebo telefon má i jiná poptávka.
            {same.slice(0, 4).map((s) => <button type="button" className="zcl-link" key={s.id} onClick={() => onOpen(s.id)}>{leadName(s)}, {day(s.receivedAt)}, {STATUS_META[s.status].label}</button>)}
          </div>
        )}

        <div className="zcl-sec">
          <h3>Původní zpráva</h3>
          <p className="zcl-quote">{lead.message || 'Bez zprávy.'}</p>
          <p className="zcl-meta">{SOURCE_LABEL[lead.source]}, přijato {dayTime(lead.receivedAt)}{lead.sourceReference && <><br />Zdroj: {lead.sourceReference}</>}</p>
        </div>

        {lacks.length > 0 && !isClosed(lead) && <p className="zcl-miss">Chybí: {lacks.join(', ')}.</p>}

        <form id="zcl-edit" style={{ display: 'contents' }} onSubmit={save}>
          <div className="zcl-sec">
            <h3>Stav a další krok</h3>
            <div className="zcl-grid">
              {wrap('status', (
                <select name="status" value={now.status} disabled={statusLocked} onChange={(e) => edit('status', e.target.value as Status)}>
                  {STATUSES.map((s) => <option key={s} value={s} disabled={!isAdmin && ADMIN_STATUSES.includes(s)}>{STATUS_META[s].label}</option>)}
                </select>
              ))}
              {wrap('assignedTo', <select name="assignedTo" value={now.assignedTo ?? ''} onChange={(e) => edit('assignedTo', (e.target.value || null) as LeadFields['assignedTo'])}><option value="">Nikdo</option><option>Martin</option><option>Zuzana</option></select>)}
              {date('nextFollowUpAt')}
              {date('lastContactAt')}
              {statusChanged && <label className="zcl-f full">Důvod změny stavu{isAdmin && ' (nepovinné)'}<input name="reason" required={!isAdmin} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Například: Zuzana volala, termín platí" /></label>}
              {txt('nextAction', 'text', true)}
            </div>
          </div>

          <div className="zcl-sec">
            <h3>Prohlídka</h3>
            <div className="zcl-grid">
              {txt('tourType', 'text', true)}
              {date('preferredDateFrom')}{date('preferredDateTo')}
              {num('groupAdults')}{num('groupMinors')}{num('groupTotal')}
              {wrap('requirements', <textarea name="requirements" value={now.requirements ?? ''} placeholder="Chůze, zájmy, místo srazu" onChange={(e) => edit('requirements', e.target.value || null)} />, true)}
            </div>
          </div>

          <div className="zcl-sec">
            <h3>Potvrzení a cena</h3>
            <div className="zcl-grid">
              {wrap('confirmedDateTime', <input type="datetime-local" name="confirmedDateTime" disabled={!isAdmin} value={now.confirmedDateTime ?? ''} onChange={(e) => edit('confirmedDateTime', e.target.value || null)} />)}
              {wrap('quoteAmount', <input type="number" name="quoteAmount" min={0} step="any" disabled={!isAdmin} value={now.quoteAmount ?? ''} onChange={(e) => edit('quoteAmount', e.target.value === '' ? null : Number(e.target.value))} />)}
              {wrap('currency', <select name="currency" disabled={!isAdmin} value={now.currency ?? ''} onChange={(e) => edit('currency', (e.target.value || null) as LeadFields['currency'])}><option value="">Nevybráno</option><option>EUR</option><option>CZK</option></select>)}
            </div>
            {!isAdmin && <p className="zcl-meta">Potvrzený termín a cenu vyplňuje jen Martin nebo Zuzana.</p>}
          </div>

          <div className="zcl-sec">
            <h3>Kontakt</h3>
            <div className="zcl-grid">
              {txt('contactName')}{txt('contactEmail', 'email')}{txt('contactPhone', 'tel')}{txt('organization')}
              {wrap('language', <select name="language" value={now.language ?? ''} onChange={(e) => edit('language', (e.target.value || null) as LeadFields['language'])}><option value="">Neznámý</option>{Object.entries(LANG_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>)}
              {wrap('duplicateOf', (
                <select name="duplicateOf" value={now.duplicateOf ?? ''} onChange={(e) => edit('duplicateOf', e.target.value || null)}>
                  <option value="">Není duplicita</option>
                  {[...same, ...leads.filter((l) => l.id !== id && !l.duplicateOf && !same.includes(l)), ...(original && original.duplicateOf ? [original] : [])].map((l) => <option key={l.id} value={l.id}>{leadName(l)}, {day(l.receivedAt)}</option>)}
                </select>
              ))}
            </div>
          </div>
        </form>

        <div className="zcl-sec">
          <h3>Časová osa</h3>
          <form className="zcl-add" onSubmit={submitNote}>
            <textarea aria-label="Nová poznámka" placeholder="Co se stalo nebo na čem jste se domluvili" value={note} maxLength={20000} onChange={(e) => setNote(e.target.value)} />
            <div className="r"><span /><button type="submit" className="zcl-btn" disabled={busy || !note.trim()}>Přidat poznámku</button></div>
          </form>
          {[...lead.events].reverse().map((ev) => <EventRow key={ev.id} ev={ev} leads={leads} />)}
        </div>
      </div>

      {Object.keys(edits).length > 0 ? (
        <div className="zcl-save">
          <span className="st" role="status">{saveError ? <span className="zcl-due">{saveError}</span> : 'Neuložené změny'}</span>
          <button type="submit" form="zcl-edit" className="zcl-btn primary" disabled={busy}>{busy ? 'Ukládá se…' : 'Uložit změny'}</button>
          <button type="button" className="zcl-btn quiet" disabled={busy} onClick={() => { setEdits({}); setReason(''); setClash(null); setSaveError(''); }}>Zahodit</button>
        </div>
      ) : (
        <div className="zcl-df">
          <span>Uloženo {dayTime(lead.updatedAt)}</span>
          {isAdmin && <button type="button" className="zcl-btn quiet danger" onClick={remove}><Icon name="delete" />Smazat</button>}
        </div>
      )}
    </>
  );
}

function EventRow({ ev, leads }: { ev: LeadEvent; leads: LeadSummary[] }) {
  return (
    <div className="zcl-msg">
      <Icon name={ev.type === 'note' ? 'sticky_note_2' : ev.type === 'created' ? 'add_circle' : 'edit'} />
      <div>
        <div className="zcl-sub">{AUTHOR(ev.author)}, {dayTime(ev.at)}</div>
        {ev.type === 'created' && <p>Poptávka založená</p>}
        {ev.fields && (
          <ul className="zcl-chg">
            {Object.entries(ev.fields).map(([k, [a, b]]) => <li key={k}><strong>{FIELD_LABEL[k as keyof LeadFields] || k}:</strong> {show(k, a, leads)} → {show(k, b, leads)}</li>)}
          </ul>
        )}
        {ev.text && <p>{ev.type === 'change' ? `Důvod: ${ev.text}` : ev.text}</p>}
      </div>
    </div>
  );
}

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
