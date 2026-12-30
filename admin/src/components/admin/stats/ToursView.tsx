import React from 'react';

export interface TourRowVM {
  slug: string;
  title: string;
  url: string;
  views: number;
  w: string;
  entries: number;
  time: string;
  enq: number;
  wa: number;
  rateNum: number;
  rate: string;
  rateW: string;
  rateColor: string;
  rateBar: string;
  rateTitle: string;
  selected: boolean;
  pick: () => void;
}

export interface TourKpiVM {
  label: string;
  value: string;
  sub: string;
  showDelta: boolean;
  delta: string;
  dbg: string;
  dfg: string;
}

export interface TourBreakdownRow {
  label: string;
  sub?: string;
  n: number;
  nFmt: string;
  share: string;
  w: string;
  color: string;
}

export interface TourBreakdownBlock {
  key: string;
  title: string;
  rows: TourBreakdownRow[];
}

export interface ToursViewProps {
  kpis: TourKpiVM[];
  rows: TourRowVM[];
  empty: boolean;
  selName: string;
  selSub: string;
  selUrl: string | null;
  onClear: () => void;
  blocks: TourBreakdownBlock[];
}

type SortKey = 'views' | 'rate' | 'enq';

const CSS = `
.ztv{display:flex;flex-direction:column;gap:12px;font-family:var(--font-sans,Inter,-apple-system,sans-serif);color:var(--ink)}
.ztv *{box-sizing:border-box}
.ztv-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--surface);border:1px solid var(--border-card);border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(21,25,38,.03)}
.ztv-kpi{padding:11px 16px;min-width:0;display:flex;flex-direction:column;gap:2px;border-left:1px solid var(--divider)}
.ztv-kpi:first-child{border-left:0}
.ztv-kpi-top{display:flex;align-items:center;justify-content:space-between;gap:4px 6px;flex-wrap:wrap}
.ztv-kpi-lbl{font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ztv-delta{font-size:10px;font-weight:750;padding:1px 6px;border-radius:999px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ztv-kpi-val-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.ztv-kpi-val{font-size:21px;font-weight:760;letter-spacing:-.03em;line-height:1.15;font-variant-numeric:tabular-nums}
.ztv-kpi-sub{font-size:11px;color:var(--hint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.ztv-grid{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(350px,1fr);gap:12px;align-items:start}
.ztv-card{background:var(--surface);border:1px solid var(--border-card);border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);overflow:hidden;min-width:0}
.ztv-ch{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--divider);flex-wrap:wrap}
.ztv-ch-title{margin:0;font-size:13.5px;font-weight:760;letter-spacing:-.015em;color:var(--ink)}
.ztv-ch-sub{margin:1px 0 0;font-size:11px;color:var(--hint)}
.ztv-sorts{display:inline-flex;background:light-dark(#F2F3F7,var(--canvas-mute));border-radius:8px;padding:2px;gap:2px}
.ztv-sort{border:0;background:transparent;border-radius:6px;padding:4px 8px;font-family:inherit;font-size:10.5px;font-weight:700;color:var(--caption);cursor:pointer}
.ztv-sort:hover{color:var(--ink)}
.ztv-sort.is-on{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.07)}

.ztv-tbl-wrap{overflow-x:auto}
.ztv-tbl{min-width:560px}
.ztv-tr{display:grid;grid-template-columns:minmax(180px,1.4fr) 108px 50px 62px 48px 52px 86px;gap:8px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--row-divider);font-size:12px}
.ztv-tr.head{padding-top:7px;padding-bottom:7px;background:var(--surface-hover);font-size:9.5px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-mute)}
.ztv-tr.row{cursor:pointer;border-left:3px solid transparent;transition:background .12s}
.ztv-tr.row:last-child{border-bottom:0}
.ztv-tr.row:hover{background:light-dark(#F8FAFC,var(--paper-warm))}
.ztv-tr.row.is-on{background:light-dark(#F2F6FC,var(--selected));border-left-color:var(--link)}
.ztv-tname{font-weight:650;color:var(--ink);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ztv-turl{font-size:10.5px;color:var(--hint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.ztv-bar-cell{display:flex;align-items:center;gap:6px}
.ztv-track{flex:1;height:5px;border-radius:999px;background:var(--divider);overflow:hidden}
.ztv-fill{display:block;height:100%;border-radius:999px;background:var(--gold)}
.ztv-num{text-align:right;font-variant-numeric:tabular-nums;color:var(--ink-soft);white-space:nowrap}
.ztv-num.b{font-weight:700;color:var(--ink)}
.ztv-pill-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums}
.ztv-pill-num.enq{background:var(--wine-tint);color:var(--link)}
.ztv-pill-num.wa{background:var(--success-soft);color:var(--success)}
.ztv-pill-num.zero{background:transparent;color:#B0B5C0;font-weight:500}
.ztv-rate{display:flex;align-items:center;justify-content:flex-end;gap:6px;font-variant-numeric:tabular-nums;font-size:11.5px;font-weight:650;white-space:nowrap}
.ztv-rate-bar{display:inline-block;height:5px;border-radius:999px}
.ztv-empty{padding:20px 14px;font-size:12px;color:var(--hint)}

.ztv-ins-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--divider);background:var(--surface-hover)}
.ztv-eyebrow{font-size:9.5px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:var(--warn)}
.ztv-ins-name{margin:2px 0 0;font-size:14.5px;font-weight:760;letter-spacing:-.02em;color:var(--ink);line-height:1.2}
.ztv-ins-sub{margin:2px 0 0;font-size:11px;color:var(--ink-mute)}
.ztv-ins-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
.ztv-chip-btn{border:1px solid var(--border-control);background:var(--surface);border-radius:7px;padding:4px 8px;font-family:inherit;font-size:11px;font-weight:650;color:var(--ink-soft);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}
.ztv-chip-btn:hover{border-color:var(--link);color:var(--link)}
.ztv-chip-btn .material-symbols-outlined{font-size:13px}

.ztv-ins-body{padding:12px 14px;display:flex;flex-direction:column;gap:11px}
.ztv-split-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ztv-mini{border:1px solid var(--divider);border-radius:10px;padding:9px 11px;background:var(--surface);min-width:0}
.ztv-mini-t{font-size:9.5px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-mute);margin-bottom:7px}
.ztv-stacked{display:flex;height:7px;border-radius:999px;overflow:hidden;background:var(--divider);gap:1px;margin-bottom:7px}
.ztv-stacked i{display:block;height:100%}
.ztv-legend{display:flex;flex-wrap:wrap;gap:4px 10px}
.ztv-leg{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--ink-soft);white-space:nowrap;font-variant-numeric:tabular-nums}
.ztv-leg i{width:7px;height:7px;border-radius:2px;display:inline-block;flex-shrink:0}
.ztv-leg b{color:var(--ink);font-weight:700}

.ztv-list-rows{display:flex;flex-direction:column;gap:6px}
.ztv-lrow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;font-size:11.5px;position:relative}
.ztv-lmain{min-width:0}
.ztv-llbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:light-dark(#2E323B,var(--ink));font-weight:500;line-height:1.25}
.ztv-lsub{font-size:10px;color:var(--hint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ztv-ltrack{height:3px;border-radius:999px;background:light-dark(#F1F2F6,var(--canvas-alt));margin-top:3px;overflow:hidden}
.ztv-ltrack i{display:block;height:100%;border-radius:999px}
.ztv-lnum{font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;text-align:right;min-width:22px}
.ztv-lpct{font-size:10.5px;color:var(--ink-mute);font-variant-numeric:tabular-nums;text-align:right;min-width:36px}

.ztv-tabs{display:flex;gap:4px;border-bottom:1px solid var(--divider);padding:0 14px;background:var(--surface-hover)}
.ztv-tab{border:0;background:none;padding:7px 8px;font-family:inherit;font-size:11px;font-weight:650;color:var(--caption);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.ztv-tab:hover{color:var(--ink)}
.ztv-tab.is-on{color:var(--link);border-bottom-color:var(--link);font-weight:750}

@media(max-width:1120px){
  .ztv-grid{grid-template-columns:1fr}
}
@media(max-width:760px){
  .ztv-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ztv-kpi:nth-child(3){border-left:0}
  .ztv-kpi:nth-child(n+3){border-top:1px solid var(--divider)}
  .ztv-split-row{grid-template-columns:1fr}
}
`;

export function ToursView({ kpis, rows, empty, selName, selSub, selUrl, onClear, blocks }: ToursViewProps) {
  const [sort, setSort] = React.useState<SortKey>('views');
  const [detailTab, setDetailTab] = React.useState<'pages' | 'buttons'>('pages');

  const sorted = React.useMemo(() => {
    const list = rows.slice();
    if (sort === 'rate') list.sort((a, b) => b.rateNum - a.rateNum || b.views - a.views);
    else if (sort === 'enq') list.sort((a, b) => b.enq - a.enq || b.wa - a.wa || b.views - a.views);
    else list.sort((a, b) => b.views - a.views);
    return list;
  }, [rows, sort]);

  const byKey = Object.fromEntries(blocks.map((b) => [b.key, b]));
  const srcBlock = byKey.src;
  const devBlock = byKey.dev;
  const goalBlock = byKey.goal;
  const pageBlock = byKey.page;
  const btnBlock = byKey.btn;

  const renderStacked = (block?: TourBreakdownBlock, maxItems = 5) => {
    if (!block || !block.rows.length) return <div style={{ fontSize: 11, color: 'light-dark(#9CA1AE,var(--ink-mute))' }}>Bez dat.</div>;
    const total = block.rows.reduce((s, r) => s + r.n, 0) || 1;
    return (
      <>
        <div className="ztv-stacked">
          {block.rows.map((r, i) => (
            <i key={i} style={{ width: `${(r.n / total) * 100}%`, background: r.color }} title={`${r.label}: ${r.nFmt} (${r.share})`} />
          ))}
        </div>
        <div className="ztv-legend">
          {block.rows.slice(0, maxItems).map((r, i) => (
            <span className="ztv-leg" key={i}>
              <i style={{ background: r.color }} />
              <span>{r.label}</span>
              <b>{r.nFmt}</b>
            </span>
          ))}
        </div>
      </>
    );
  };

  const activeListBlock = detailTab === 'pages' ? pageBlock : btnBlock;

  return (
    <section className="ztv" data-screen-label="Túry">
      <style>{CSS}</style>

      {/* Compact single-row KPI strip */}
      <div className="ztv-kpis">
        {kpis.map((k, i) => (
          <div className="ztv-kpi" key={i}>
            <div className="ztv-kpi-top">
              <span className="ztv-kpi-lbl">{k.label}</span>
              {k.showDelta && (
                <span className="ztv-delta" style={{ background: k.dbg, color: k.dfg }}>{k.delta}</span>
              )}
            </div>
            <div className="ztv-kpi-val-row">
              <span className="ztv-kpi-val">{k.value}</span>
              <span className="ztv-kpi-sub">{k.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main 2-column compact cockpit */}
      <div className="ztv-grid">
        {/* Left: sortable compact tours list */}
        <div className="ztv-card">
          <div className="ztv-ch">
            <div>
              <h3 className="ztv-ch-title">Které prohlídky zajímají</h3>
              <p className="ztv-ch-sub">Klikni na řádek pro detail vpravo · seřazeno podle výkonu</p>
            </div>
            <div className="ztv-sorts" role="group" aria-label="Řazení prohlídek">
              {([['views', 'Zobrazení'], ['enq', 'Poptávky'], ['rate', 'Konverze']] as [SortKey, string][]).map(([k, lbl]) => (
                <button
                  type="button"
                  key={k}
                  className={`ztv-sort ${sort === k ? 'is-on' : ''}`}
                  onClick={() => setSort(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <div className="ztv-tbl-wrap">
            <div className="ztv-tbl">
              <div className="ztv-tr head">
                <span>Prohlídka</span>
                <span>Zobrazení</span>
                <span style={{ textAlign: 'right' }}>Vstup</span>
                <span style={{ textAlign: 'right' }}>Ø čas</span>
                <span style={{ textAlign: 'right', color: 'var(--link)' }}>Popt.</span>
                <span style={{ textAlign: 'right', color: 'var(--success)' }}>WA/tel</span>
                <span style={{ textAlign: 'right' }}>Konverze</span>
              </div>
              {sorted.map((r) => (
                <div
                  key={r.slug}
                  onClick={r.pick}
                  className={`ztv-tr row ${r.selected ? 'is-on' : ''}`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.pick(); } }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="ztv-tname">{r.title}</div>
                    <div className="ztv-turl">{r.url}</div>
                  </div>
                  <div className="ztv-bar-cell">
                    <span className="ztv-track"><span className="ztv-fill" style={{ width: r.w }} /></span>
                    <span className="ztv-num b" style={{ minWidth: 26 }}>{r.views}</span>
                  </div>
                  <span className="ztv-num">{r.entries}</span>
                  <span className="ztv-num">{r.time}</span>
                  <span style={{ textAlign: 'right' }}>
                    <span className={`ztv-pill-num ${r.enq > 0 ? 'enq' : 'zero'}`}>{r.enq}</span>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <span className={`ztv-pill-num ${r.wa > 0 ? 'wa' : 'zero'}`}>{r.wa}</span>
                  </span>
                  <div className="ztv-rate" style={{ color: r.rateColor }} title={r.rateTitle}>
                    <span className="ztv-rate-bar" style={{ width: r.rateW, background: r.rateBar }} />
                    {r.rate}
                  </div>
                </div>
              ))}
              {empty && <div className="ztv-empty">V tomto období žádné zobrazení prohlídek.</div>}
            </div>
          </div>
        </div>

        {/* Right: compact live inspector */}
        <div className="ztv-card">
          <div className="ztv-ins-head">
            <div style={{ minWidth: 0 }}>
              <div className="ztv-eyebrow">Odkud přišli & co udělali</div>
              <div className="ztv-ins-name">{selName}</div>
              <div className="ztv-ins-sub">{selSub}</div>
            </div>
            <div className="ztv-ins-actions">
              {selUrl && (
                <a className="ztv-chip-btn" href={`https://zuzapragtour.de${selUrl}`} target="_blank" rel="noopener noreferrer" title="Otevřít prohlídku na webu">
                  <span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>
                </a>
              )}
              {selUrl && (
                <button type="button" className="ztv-chip-btn" onClick={onClear}>Všechny</button>
              )}
            </div>
          </div>

          <div className="ztv-ins-body">
            <div className="ztv-split-row">
              <div className="ztv-mini">
                <div className="ztv-mini-t">Zdroj návštěvy</div>
                {renderStacked(srcBlock, 5)}
              </div>
              <div className="ztv-mini">
                <div className="ztv-mini-t">Zařízení</div>
                {renderStacked(devBlock, 2)}
              </div>
            </div>

            <div className="ztv-mini">
              <div className="ztv-mini-t">Co udělali potom</div>
              {renderStacked(goalBlock, 5)}
            </div>
          </div>

          <div className="ztv-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={detailTab === 'pages'} className={`ztv-tab ${detailTab === 'pages' ? 'is-on' : ''}`} onClick={() => setDetailTab('pages')}>
              Z jaké stránky přišli
            </button>
            <button type="button" role="tab" aria-selected={detailTab === 'buttons'} className={`ztv-tab ${detailTab === 'buttons' ? 'is-on' : ''}`} onClick={() => setDetailTab('buttons')}>
              Přes jaké tlačítko
            </button>
          </div>

          <div className="ztv-ins-body" style={{ paddingTop: 10 }}>
            <div className="ztv-list-rows">
              {(activeListBlock?.rows || []).slice(0, 6).map((r, i) => (
                <div className="ztv-lrow" key={i}>
                  <div className="ztv-lmain">
                    <div className="ztv-llbl" title={r.label}>{r.label}</div>
                    {r.sub && <div className="ztv-lsub">{r.sub}</div>}
                    <div className="ztv-ltrack"><i style={{ width: r.w, background: r.color }} /></div>
                  </div>
                  <span className="ztv-lnum">{r.nFmt}</span>
                  <span className="ztv-lpct">{r.share}</span>
                </div>
              ))}
              {(!activeListBlock || !activeListBlock.rows.length) && (
                <div style={{ fontSize: 11.5, color: 'light-dark(#9CA1AE,var(--ink-mute))' }}>V tomto období bez dat.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ToursView;
