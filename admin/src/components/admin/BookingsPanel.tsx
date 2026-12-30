import React from 'react';
import {
  STATUS_META,
  SOURCE_META,
  REVIEW_TARGETS,
  buildReviewMessage,
  cleanPhoneForWa,
  exportBookingsCsv,
  fetchBookings,
  formatDateCz,
  saveLocalBookings,
  todayIso,
  type Booking,
  type BookingSource,
  type BookingStatus,
  type ReviewTargetKey,
} from '../../lib/bookings';

export interface BookingsHandle {
  openNew: () => void;
  exportCsv: () => void;
}

export interface BookingsPanelProps {
  onNotify: (msg: string, err?: boolean) => void;
}

type FilterKey = 'all' | 'poptano' | 'potvrzeno' | 'need_review' | 'recenze_vyzadana' | 'zruseno';
type ViewMode = 'list' | 'calendar';

const TOUR_OPTIONS = [
  'Altstadt & Prager Geschichte',
  'Prager Burg & Kleinseite',
  'Deutsches Prag & Kafka',
  'Verstecktes Prag abseits der Massen',
  'Havel & Samtene Revolution',
  'Individuelle Stadtführung',
];

const WEEK_CS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
const MONTHS_CS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];

const CSS = `
.zbk{display:flex;flex-direction:column;gap:14px;font-family:var(--font-sans);color:var(--ink)}
.zbk *{box-sizing:border-box}

.zbk-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--surface);border:1px solid var(--border-card);border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(21,25,38,.03)}
.zbk-kpi{padding:12px 16px;border-left:1px solid var(--divider);display:flex;flex-direction:column;gap:2px;text-align:left;background:var(--surface);border-top:0;border-right:0;border-bottom:0;cursor:pointer;font-family:inherit;transition:background .12s}
.zbk-kpi:first-child{border-left:0}
.zbk-kpi:hover{background:var(--surface-hover)}
.zbk-kpi.is-on{background:light-dark(#F4F7FC,var(--selected))}
.zbk-kpi-lbl{font-size:10px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-mute)}
.zbk-kpi-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.zbk-kpi-val{font-size:22px;font-weight:780;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ink)}
.zbk-kpi-val.green{color:var(--success-text)}
.zbk-kpi-val.amber{color:var(--warn)}
.zbk-kpi-val.navy{color:var(--link)}
.zbk-kpi-sub{font-size:11px;color:var(--hint)}

.zbk-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.zbk-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.zbk-chip{border:1px solid light-dark(#E2E5EC,var(--border-control));background:var(--surface);border-radius:999px;padding:5px 11px;font-family:inherit;font-size:11.5px;font-weight:650;color:var(--label);cursor:pointer;display:inline-flex;align-items:center;gap:5px}
.zbk-chip:hover{border-color:var(--link);color:var(--link)}
.zbk-chip.is-on{background:var(--active-control);border-color:var(--active-control);color:#fff}
.zbk-chip.is-review:not(.is-on){border-color:light-dark(#B7E4D3,#2B6256);background:light-dark(#F1FAF6,var(--success-soft));color:var(--success-text)}
.zbk-chip b{font-variant-numeric:tabular-nums;font-size:10.5px;opacity:.8}

.zbk-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.zbk-search{position:relative;display:flex;align-items:center}
.zbk-search .material-symbols-outlined{position:absolute;left:9px;font-size:16px;color:light-dark(#9CA1AE,var(--ink-mute));pointer-events:none}
.zbk-search input{border:1px solid light-dark(#E2E5EC,var(--border-control));background:var(--surface);border-radius:9px;padding:6px 10px 6px 30px;font-family:inherit;font-size:12px;color:var(--ink);width:210px;outline:none}
.zbk-search input:focus{border-color:var(--link);box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zbk-seg{display:inline-flex;background:var(--canvas-mute);border-radius:9px;padding:3px;gap:2px}
.zbk-seg button{border:0;background:transparent;border-radius:6px;padding:4px 9px;font-family:inherit;font-size:11.5px;font-weight:700;color:var(--caption);cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.zbk-seg button .material-symbols-outlined{font-size:15px}
.zbk-seg button.is-on{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}

.zbk-card{background:var(--surface);border:1px solid var(--border-card);border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);overflow:hidden}
.zbk-tbl-wrap{overflow-x:auto}
.zbk-tbl{min-width:860px}
.zbk-tr{display:grid;grid-template-columns:116px minmax(165px,1.2fr) minmax(170px,1.3fr) 92px 156px 196px;gap:12px;align-items:center;padding:9px 14px;border-bottom:1px solid var(--row-divider);font-size:12.5px}
.zbk-tr.head{background:var(--surface-hover);padding-top:8px;padding-bottom:8px;font-size:9.5px;font-weight:750;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-mute)}
.zbk-tr.row:last-child{border-bottom:0}
.zbk-tr.row:hover{background:var(--surface-hover)}
.zbk-tr.row.is-past{background:light-dark(#FCFDFD,var(--paper-warm))}
.zbk-date{font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink);line-height:1.2}
.zbk-time{font-size:11px;color:var(--ink-mute);margin-top:2px;display:flex;align-items:center;gap:5px}
.zbk-tag-today{font-size:9px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;background:var(--primary);color:#fff;padding:1px 5px;border-radius:4px}
.zbk-guest{font-weight:650;color:var(--ink);line-height:1.25}
.zbk-contact{font-size:11px;color:var(--ink-mute);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zbk-tour{font-weight:550;color:light-dark(#2E323B,var(--ink));line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zbk-note{font-size:11px;color:var(--hint);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zbk-src{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:650;color:var(--label);white-space:nowrap}
.zbk-src .material-symbols-outlined{font-size:14px}
.zbk-status-sel{border:1px solid transparent;border-radius:8px;padding:4px 8px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer;outline:none;max-width:100%}
.zbk-status-sel:focus{box-shadow:0 0 0 2px rgba(20,66,123,.2)}
.zbk-acts{display:flex;align-items:center;justify-content:flex-end;gap:6px}
.zbk-rbtn{border:0;background:#168568;color:#fff;border-radius:8px;padding:5px 9px;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.zbk-rbtn:hover{background:#116B53}
.zbk-rbtn.done{background:light-dark(#EEF0F7,var(--violet-soft));color:var(--violet)}
.zbk-rbtn.done:hover{background:light-dark(#E3E6F2,var(--rule))}
.zbk-rbtn .material-symbols-outlined{font-size:14px}
.zbk-ibtn{width:28px;height:28px;border:1px solid transparent;background:transparent;border-radius:7px;color:var(--ink-mute);display:grid;place-items:center;cursor:pointer}
.zbk-ibtn:hover{background:light-dark(#F1F2F6,var(--canvas-alt));color:var(--ink);border-color:light-dark(#E2E5EC,var(--border-control))}
.zbk-ibtn.del:hover{background:var(--danger-soft);color:var(--danger);border-color:var(--danger-border)}
.zbk-ibtn .material-symbols-outlined{font-size:16px}
.zbk-empty{padding:36px 16px;text-align:center;color:var(--hint);font-size:13px}

/* Calendar */
.zbk-cal-head{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--divider)}
.zbk-cal-head h3{margin:0;font-size:15px;font-weight:760;text-transform:capitalize}
.zbk-cal-nav{display:flex;gap:6px}
.zbk-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.zbk-cal-wd{padding:7px 8px;text-align:center;font-size:10px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-mute);background:var(--surface-hover);border-bottom:1px solid var(--divider);border-left:1px solid var(--row-divider)}
.zbk-cal-wd:nth-child(7n+1){border-left:0}
.zbk-cal-cell{min-height:92px;padding:6px;border-bottom:1px solid var(--divider);border-left:1px solid var(--row-divider);display:flex;flex-direction:column;gap:4px;min-width:0}
.zbk-cal-cell:nth-child(7n+1){border-left:0}
.zbk-cal-cell.out{background:var(--surface-hover);opacity:.55}
.zbk-cal-cell.today{background:light-dark(#F4F7FC,var(--selected))}
.zbk-cal-dn{font-size:11px;font-weight:700;color:var(--caption);display:flex;align-items:center;justify-content:space-between}
.zbk-cal-cell.today .zbk-cal-dn span{background:var(--primary);color:#fff;width:20px;height:20px;border-radius:999px;display:grid;place-items:center;font-size:10.5px}
.zbk-ev{border:0;text-align:left;padding:3px 6px;border-radius:6px;font-family:inherit;font-size:10.5px;font-weight:650;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%}
.zbk-ev:hover{filter:brightness(.96)}

.zbk-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--hint)}
.zbk-pill-info{display:inline-flex;align-items:center;gap:5px;background:light-dark(#F4F5F8,var(--canvas-alt));border:1px solid var(--border-card);border-radius:999px;padding:4px 10px;font-size:11px;color:light-dark(#555B67,var(--ink-soft))}
.zbk-pill-info .material-symbols-outlined{font-size:14px;color:var(--link)}

/* Modal */
.zbk-bg{position:fixed;inset:0;z-index:135;background:rgba(16,18,26,.45);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
.zbk-modal{width:min(580px,100%);max-height:92vh;overflow-y:auto;background:var(--surface);border:1px solid var(--border-card);border-radius:20px;box-shadow:0 28px 72px rgba(16,18,26,.28);display:flex;flex-direction:column}
.zbk-mh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 22px 14px;border-bottom:1px solid var(--divider)}
.zbk-mh h3{margin:0;font-size:17px;font-weight:800;letter-spacing:-.02em}
.zbk-mh p{margin:3px 0 0;font-size:12px;color:var(--ink-mute)}
.zbk-mb{padding:16px 22px 18px;display:flex;flex-direction:column;gap:12px}
.zbk-fgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.zbk-field{display:flex;flex-direction:column;gap:4px}
.zbk-field.full{grid-column:1 / -1}
.zbk-field label{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--caption)}
.zbk-field input,.zbk-field select,.zbk-field textarea{border:1px solid var(--border-control);border-radius:9px;padding:8px 10px;font-family:inherit;font-size:13px;color:var(--ink);background:var(--surface);outline:none}
.zbk-field input:focus,.zbk-field select:focus,.zbk-field textarea:focus{border-color:var(--link);box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zbk-field textarea{resize:vertical;min-height:74px;line-height:1.5}
.zbk-field textarea.review{min-height:175px;font-size:12.5px}
.zbk-mf{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 22px 18px;border-top:1px solid var(--divider);flex-wrap:wrap}
.zbk-mbtn{border:1px solid var(--border-control);background:var(--surface);border-radius:10px;padding:8px 14px;font-family:inherit;font-size:12.5px;font-weight:700;color:var(--ink-soft);cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
.zbk-mbtn:hover{border-color:var(--link);color:var(--link)}
.zbk-mbtn.primary{border:0;background:var(--primary);color:#fff}
.zbk-mbtn.primary:hover{background:var(--primary-hover)}
.zbk-mbtn.wa{border:0;background:#168568;color:#fff}
.zbk-mbtn.wa:hover{background:#116B53}
.zbk-mbtn:disabled{opacity:.45;cursor:default}
.zbk-mbtn .material-symbols-outlined{font-size:16px}
.zbk-rlinks{display:flex;gap:6px;flex-wrap:wrap}

@media(max-width:760px){
  .zbk-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .zbk-kpi:nth-child(3){border-left:0}
  .zbk-kpi:nth-child(n+3){border-top:1px solid var(--divider)}
  .zbk-fgrid{grid-template-columns:1fr}
  .zbk-search input{width:170px}
}
`;

function blankBooking(): Booking {
  return {
    id: 'bk-' + Date.now(),
    guestName: '',
    email: '',
    phone: '',
    tourTitle: TOUR_OPTIONS[0],
    date: todayIso(),
    time: '10:00',
    people: 2,
    lang: 'de',
    source: 'whatsapp',
    status: 'poptano',
    notes: '',
    createdAt: todayIso(),
  };
}

export const BookingsPanel = React.forwardRef<BookingsHandle, BookingsPanelProps>(function BookingsPanel({ onNotify }, ref) {
  const [items, setItems] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [storage, setStorage] = React.useState<'api' | 'local'>('local');
  const [filter, setFilter] = React.useState<FilterKey>('all');
  const [query, setQuery] = React.useState('');
  const [mode, setMode] = React.useState<ViewMode>('list');
  const [editing, setEditing] = React.useState<Booking | null>(null);
  const [isNew, setIsNew] = React.useState(false);
  const [reviewing, setReviewing] = React.useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = React.useState<ReviewTargetKey>('funnel');
  const [reviewText, setReviewText] = React.useState('');
  const [calMonth, setCalMonth] = React.useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const today = todayIso();

  React.useEffect(() => {
    let alive = true;
    fetchBookings().then((res) => {
      if (!alive) return;
      setItems(res.items);
      setStorage(res.storage);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const persist = React.useCallback((next: Booking[]) => {
    setItems(next);
    saveLocalBookings(next);
  }, []);

  React.useImperativeHandle(ref, () => ({
    openNew: () => { setIsNew(true); setEditing(blankBooking()); },
    exportCsv: () => { exportBookingsCsv(items); onNotify('CSV export rezervací je připraven.'); },
  }), [items, onNotify]);

  React.useEffect(() => {
    if (!reviewing) return;
    const t = REVIEW_TARGETS.find((x) => x.key === reviewTarget) || REVIEW_TARGETS[0];
    setReviewText(buildReviewMessage(reviewing, t.url).body);
  }, [reviewing, reviewTarget]);

  const counts = React.useMemo(() => {
    const c = { all: items.length, poptano: 0, potvrzeno: 0, need_review: 0, recenze_vyzadana: 0, zruseno: 0, upcoming: 0 };
    for (const b of items) {
      if (b.status === 'poptano') c.poptano++;
      else if (b.status === 'potvrzeno') { c.potvrzeno++; if (b.date >= today) c.upcoming++; }
      else if (b.status === 'probehlo') c.need_review++;
      else if (b.status === 'recenze_vyzadana') c.recenze_vyzadana++;
      else if (b.status === 'zruseno') c.zruseno++;
    }
    return c;
  }, [items, today]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((b) => {
        if (filter === 'need_review') return b.status === 'probehlo';
        if (filter !== 'all' && b.status !== filter) return false;
        if (!q) return true;
        return `${b.guestName} ${b.tourTitle} ${b.email} ${b.phone} ${b.notes}`.toLowerCase().includes(q);
      })
      .sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : b.date.localeCompare(a.date)));
  }, [items, filter, query]);

  const updateStatus = (id: string, status: BookingStatus) => {
    const next = items.map((b) => (
      b.id === id
        ? { ...b, status, reviewRequestedAt: status === 'recenze_vyzadana' ? (b.reviewRequestedAt || today) : b.reviewRequestedAt }
        : b
    ));
    persist(next);
    onNotify(`Stav změněn na „${STATUS_META[status].label}“.`);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.guestName.trim()) return;
    const next = isNew
      ? [editing, ...items]
      : items.map((b) => (b.id === editing.id ? editing : b));
    persist(next);
    setEditing(null);
    onNotify(isNew ? 'Rezervace přidána.' : 'Rezervace upravena.');
  };

  const remove = (b: Booking) => {
    if (!window.confirm(`Smazat rezervaci pro „${b.guestName}“?`)) return;
    persist(items.filter((x) => x.id !== b.id));
    onNotify('Rezervace smazána.');
  };

  const openReview = (b: Booking) => {
    setReviewTarget('funnel');
    setReviewing(b);
  };

  const markReviewSent = () => {
    if (!reviewing) return;
    updateStatus(reviewing.id, 'recenze_vyzadana');
    setReviewing(null);
  };

  const copyReviewText = async () => {
    try {
      await navigator.clipboard.writeText(reviewText);
      onNotify('Text žádosti zkopírován do schránky.');
    } catch {
      onNotify('Kopírování selhalo.', true);
    }
  };

  // Calendar grid for current month
  const calDays = React.useMemo(() => {
    const first = new Date(calMonth.y, calMonth.m, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const startDate = new Date(calMonth.y, calMonth.m, 1 - startOffset);
    const two = (n: number) => String(n).padStart(2, '0');
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const ymd = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
      return { d, ymd, inMonth: d.getMonth() === calMonth.m, list: items.filter((b) => b.date === ymd) };
    });
  }, [calMonth, items]);

  const reviewTargetObj = REVIEW_TARGETS.find((x) => x.key === reviewTarget) || REVIEW_TARGETS[0];
  const reviewSubj = reviewing ? buildReviewMessage(reviewing, reviewTargetObj.url).subject : '';
  const waDigits = reviewing ? cleanPhoneForWa(reviewing.phone) : '';

  return (
    <div className="zbk">
      <style>{CSS}</style>

      {/* Compact KPI strip */}
      <div className="zbk-kpis">
        <button type="button" className={`zbk-kpi ${filter === 'potvrzeno' ? 'is-on' : ''}`} onClick={() => setFilter(filter === 'potvrzeno' ? 'all' : 'potvrzeno')}>
          <span className="zbk-kpi-lbl">Nadcházející</span>
          <div className="zbk-kpi-row">
            <span className="zbk-kpi-val navy">{counts.upcoming}</span>
            <span className="zbk-kpi-sub">potvrzených termínů</span>
          </div>
        </button>
        <button type="button" className={`zbk-kpi ${filter === 'poptano' ? 'is-on' : ''}`} onClick={() => setFilter(filter === 'poptano' ? 'all' : 'poptano')}>
          <span className="zbk-kpi-lbl">Čeká na potvrzení</span>
          <div className="zbk-kpi-row">
            <span className="zbk-kpi-val amber">{counts.poptano}</span>
            <span className="zbk-kpi-sub">nových poptávek</span>
          </div>
        </button>
        <button type="button" className={`zbk-kpi ${filter === 'need_review' ? 'is-on' : ''}`} onClick={() => setFilter(filter === 'need_review' ? 'all' : 'need_review')}>
          <span className="zbk-kpi-lbl">Požádat o recenzi</span>
          <div className="zbk-kpi-row">
            <span className="zbk-kpi-val green">{counts.need_review}</span>
            <span className="zbk-kpi-sub">proběhlých bez žádosti</span>
          </div>
        </button>
        <button type="button" className={`zbk-kpi ${filter === 'recenze_vyzadana' ? 'is-on' : ''}`} onClick={() => setFilter(filter === 'recenze_vyzadana' ? 'all' : 'recenze_vyzadana')}>
          <span className="zbk-kpi-lbl">Recenze vyžádána</span>
          <div className="zbk-kpi-row">
            <span className="zbk-kpi-val">{counts.recenze_vyzadana}</span>
            <span className="zbk-kpi-sub">odesláno hostům</span>
          </div>
        </button>
      </div>

      {/* Filters + view toggle */}
      <div className="zbk-bar">
        <div className="zbk-chips">
          {([
            ['all', 'Vše', counts.all],
            ['need_review', 'Čeká na recenzi', counts.need_review],
            ['poptano', 'Poptáno', counts.poptano],
            ['potvrzeno', 'Potvrzeno', counts.potvrzeno],
            ['recenze_vyzadana', 'Recenze poslána', counts.recenze_vyzadana],
            ['zruseno', 'Zrušeno', counts.zruseno],
          ] as [FilterKey, string, number][]).map(([k, lbl, cnt]) => (
            <button
              type="button"
              key={k}
              className={`zbk-chip ${filter === k ? 'is-on' : ''} ${k === 'need_review' && cnt > 0 ? 'is-review' : ''}`}
              onClick={() => setFilter(k)}
            >
              {lbl} <b>{cnt}</b>
            </button>
          ))}
        </div>

        <div className="zbk-right">
          <div className="zbk-search">
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hledat hosta, túru…" />
          </div>
          <div className="zbk-seg" role="group" aria-label="Zobrazení">
            <button type="button" className={mode === 'list' ? 'is-on' : ''} onClick={() => setMode('list')}>
              <span className="material-symbols-outlined" aria-hidden="true">format_list_bulleted</span>Seznam
            </button>
            <button type="button" className={mode === 'calendar' ? 'is-on' : ''} onClick={() => setMode('calendar')}>
              <span className="material-symbols-outlined" aria-hidden="true">calendar_month</span>Kalendář
            </button>
          </div>
        </div>
      </div>

      {/* Main content card */}
      {mode === 'list' ? (
        <div className="zbk-card">
          <div className="zbk-tbl-wrap">
            <div className="zbk-tbl">
              <div className="zbk-tr head">
                <span>Termín</span>
                <span>Host</span>
                <span>Prohlídka</span>
                <span>Zdroj</span>
                <span>Stav</span>
                <span style={{ textAlign: 'right' }}>Akce</span>
              </div>
              {loading && <div className="zbk-empty">Načítám rezervace…</div>}
              {!loading && filtered.length === 0 && (
                <div className="zbk-empty">Žádné rezervace neodpovídají filtru.</div>
              )}
              {!loading && filtered.map((b) => {
                const st = STATUS_META[b.status];
                const src = SOURCE_META[b.source];
                const isToday = b.date === today;
                const needsReview = b.status === 'probehlo';
                return (
                  <div className={`zbk-tr row ${b.date < today ? 'is-past' : ''}`} key={b.id}>
                    <div>
                      <div className="zbk-date">{formatDateCz(b.date)}</div>
                      <div className="zbk-time">
                        {b.time} · {b.people} os.
                        {isToday && <span className="zbk-tag-today">Dnes</span>}
                      </div>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="zbk-guest">{b.guestName}</div>
                      <div className="zbk-contact">{b.email || b.phone || 'bez kontaktu'} · {b.lang.toUpperCase()}</div>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="zbk-tour" title={b.tourTitle}>{b.tourTitle}</div>
                      {b.notes && <div className="zbk-note" title={b.notes}>{b.notes}</div>}
                    </div>
                    <div>
                      <span className="zbk-src" style={{ color: src.color }}>
                        <span className="material-symbols-outlined" aria-hidden="true">{src.icon}</span>
                        {src.label}
                      </span>
                    </div>
                    <div>
                      <select
                        className="zbk-status-sel"
                        aria-label={`Stav rezervace ${b.guestName}`}
                        value={b.status}
                        style={{ background: st.bg, color: st.fg }}
                        onChange={(e) => updateStatus(b.id, e.target.value as BookingStatus)}
                      >
                        {(Object.keys(STATUS_META) as BookingStatus[]).map((k) => (
                          <option key={k} value={k}>{STATUS_META[k].label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="zbk-acts">
                      {needsReview && (
                        <button type="button" className="zbk-rbtn" onClick={() => openReview(b)}>
                          <span className="material-symbols-outlined" aria-hidden="true">star</span>
                          Požádat o recenzi
                        </button>
                      )}
                      {b.status === 'recenze_vyzadana' && (
                        <button type="button" className="zbk-rbtn done" onClick={() => openReview(b)} title={b.reviewRequestedAt ? `Vyžádáno ${formatDateCz(b.reviewRequestedAt)}` : ''}>
                          <span className="material-symbols-outlined" aria-hidden="true">check</span>
                          Posláno
                        </button>
                      )}
                      <button type="button" className="zbk-ibtn" onClick={() => { setIsNew(false); setEditing({ ...b }); }} title="Upravit" aria-label="Upravit">
                        <span className="material-symbols-outlined" aria-hidden="true">edit</span>
                      </button>
                      <button type="button" className="zbk-ibtn del" onClick={() => remove(b)} title="Smazat" aria-label="Smazat">
                        <span className="material-symbols-outlined" aria-hidden="true">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="zbk-card">
          <div className="zbk-cal-head">
            <h3>{MONTHS_CS[calMonth.m]} {calMonth.y}</h3>
            <div className="zbk-cal-nav">
              <button type="button" className="zbk-ibtn" aria-label="Předchozí měsíc" onClick={() => setCalMonth((c) => (c.m === 0 ? { y: c.y - 1, m: 11 } : { y: c.y, m: c.m - 1 }))}>
                <span className="material-symbols-outlined" aria-hidden="true">chevron_left</span>
              </button>
              <button type="button" className="zbk-mbtn" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => { const d = new Date(); setCalMonth({ y: d.getFullYear(), m: d.getMonth() }); }}>
                Dnes
              </button>
              <button type="button" className="zbk-ibtn" aria-label="Další měsíc" onClick={() => setCalMonth((c) => (c.m === 11 ? { y: c.y + 1, m: 0 } : { y: c.y, m: c.m + 1 }))}>
                <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
              </button>
            </div>
          </div>
          <div className="zbk-cal-grid">
            {WEEK_CS.map((w) => <div className="zbk-cal-wd" key={w}>{w}</div>)}
            {calDays.map((cell) => (
              <div className={`zbk-cal-cell ${cell.inMonth ? '' : 'out'} ${cell.ymd === today ? 'today' : ''}`} key={cell.ymd}>
                <div className="zbk-cal-dn"><span>{cell.d.getDate()}</span></div>
                {cell.list.map((b) => {
                  const st = STATUS_META[b.status];
                  return (
                    <button
                      type="button"
                      key={b.id}
                      className="zbk-ev"
                      style={{ background: st.bg, color: st.fg }}
                      title={`${b.time} · ${b.guestName} · ${b.tourTitle}`}
                      onClick={() => { setIsNew(false); setEditing({ ...b }); }}
                    >
                      {b.time} {b.guestName}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="zbk-foot">
        <span className="zbk-pill-info">
          <span className="material-symbols-outlined" aria-hidden="true">info</span>
          {storage === 'api'
            ? 'Zatím ukázková data + změny v prohlížeči (pro ostré uložení napojíme Netlify Blobs + Netlify Forms).'
            : 'Zatím uloženo lokálně v prohlížeči (pro ostré uložení napojíme Netlify Blobs + Netlify Forms).'}
        </span>
        <span>Osobní údaje hostů se nikdy neposílají do anonymní statistiky ani do gitu.</span>
      </div>

      {/* Add / Edit modal */}
      {editing && (
        <div className="zbk-bg" onClick={() => setEditing(null)}>
          <form className="zbk-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} onSubmit={saveEdit}>
            <div className="zbk-mh">
              <div>
                <h3>{isNew ? 'Nová rezervace / poptávka' : 'Upravit rezervaci'}</h3>
                <p>Rychlý zápis z formuláře, WhatsAppu, e-mailu nebo telefonu.</p>
              </div>
              <button type="button" className="zbk-ibtn" onClick={() => setEditing(null)} aria-label="Zavřít">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="zbk-mb">
              <div className="zbk-fgrid">
                <div className="zbk-field full">
                  <label>Jméno hosta / skupiny *</label>
                  <input required value={editing.guestName} onChange={(e) => setEditing({ ...editing, guestName: e.target.value })} placeholder="např. Familie Weber" autoFocus />
                </div>
                <div className="zbk-field">
                  <label>E-mail</label>
                  <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} placeholder="host@example.de" />
                </div>
                <div className="zbk-field">
                  <label>Telefon / WhatsApp</label>
                  <input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} placeholder="+49 170 …" />
                </div>
                <div className="zbk-field full">
                  <label>Prohlídka</label>
                  <input list="zbk-tours-list" value={editing.tourTitle} onChange={(e) => setEditing({ ...editing, tourTitle: e.target.value })} />
                  <datalist id="zbk-tours-list">
                    {TOUR_OPTIONS.map((t) => <option key={t} value={t} />)}
                  </datalist>
                </div>
                <div className="zbk-field">
                  <label>Datum</label>
                  <input type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                </div>
                <div className="zbk-field">
                  <label>Čas</label>
                  <input type="time" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} />
                </div>
                <div className="zbk-field">
                  <label>Počet osob</label>
                  <input type="number" min={1} max={50} value={editing.people} onChange={(e) => setEditing({ ...editing, people: Math.max(1, Number(e.target.value) || 1) })} />
                </div>
                <div className="zbk-field">
                  <label>Jazyk zprávy</label>
                  <select value={editing.lang} onChange={(e) => setEditing({ ...editing, lang: e.target.value as 'de' | 'en' })}>
                    <option value="de">Němčina (DE)</option>
                    <option value="en">Angličtina (EN)</option>
                  </select>
                </div>
                <div className="zbk-field">
                  <label>Zdroj</label>
                  <select value={editing.source} onChange={(e) => setEditing({ ...editing, source: e.target.value as BookingSource })}>
                    {(Object.keys(SOURCE_META) as BookingSource[]).map((k) => (
                      <option key={k} value={k}>{SOURCE_META[k].label}</option>
                    ))}
                  </select>
                </div>
                <div className="zbk-field">
                  <label>Stav</label>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as BookingStatus })}>
                    {(Object.keys(STATUS_META) as BookingStatus[]).map((k) => (
                      <option key={k} value={k}>{STATUS_META[k].label}</option>
                    ))}
                  </select>
                </div>
                <div className="zbk-field full">
                  <label>Poznámka</label>
                  <textarea value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} placeholder="např. přeposlala máma z WhatsAppu, sraz u Prašné brány…" />
                </div>
              </div>
            </div>
            <div className="zbk-mf">
              <button type="button" className="zbk-mbtn" onClick={() => setEditing(null)}>Zrušit</button>
              <button type="submit" className="zbk-mbtn primary">
                <span className="material-symbols-outlined" aria-hidden="true">check</span>
                {isNew ? 'Přidat rezervaci' : 'Uložit změny'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 1-click "Rate my tour" modal */}
      {reviewing && (
        <div className="zbk-bg" onClick={() => setReviewing(null)}>
          <div className="zbk-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="zbk-mh">
              <div>
                <h3>Požádat o recenzi · {reviewing.guestName}</h3>
                <p>{reviewing.tourTitle} · {formatDateCz(reviewing.date)} · {reviewing.lang.toUpperCase()}</p>
              </div>
              <button type="button" className="zbk-ibtn" onClick={() => setReviewing(null)} aria-label="Zavřít">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="zbk-mb">
              <div className="zbk-field">
                <label>Odkaz na hodnocení</label>
                <div className="zbk-rlinks">
                  {REVIEW_TARGETS.map((t) => (
                    <button
                      type="button"
                      key={t.key}
                      className={`zbk-chip ${reviewTarget === t.key ? 'is-on' : ''}`}
                      onClick={() => setReviewTarget(t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="zbk-field">
                <label>Připravená zpráva (můžeš upravit)</label>
                <textarea className="review" value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
              </div>
            </div>
            <div className="zbk-mf">
              <button type="button" className="zbk-mbtn" onClick={copyReviewText}>
                <span className="material-symbols-outlined" aria-hidden="true">content_copy</span>
                Zkopírovat
              </button>
              <a
                className="zbk-mbtn"
                href={reviewing.email ? `mailto:${encodeURIComponent(reviewing.email)}?subject=${encodeURIComponent(reviewSubj)}&body=${encodeURIComponent(reviewText)}` : undefined}
                aria-disabled={!reviewing.email}
                style={!reviewing.email ? { pointerEvents: 'none', opacity: 0.45 } : undefined}
              >
                <span className="material-symbols-outlined" aria-hidden="true">mail</span>
                E-mail
              </a>
              <a
                className="zbk-mbtn wa"
                href={waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(reviewText)}` : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!waDigits}
                style={!waDigits ? { pointerEvents: 'none', opacity: 0.45 } : undefined}
              >
                <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                WhatsApp
              </a>
              <button type="button" className="zbk-mbtn primary" onClick={markReviewSent}>
                <span className="material-symbols-outlined" aria-hidden="true">check_circle</span>
                Označit jako odesláno
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default BookingsPanel;
