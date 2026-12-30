import React from 'react';
import {
  buildAgentExport,
  loadAgentExportInputs,
  serializeAgentExport,
  triggerDownload,
  type AgentExportOptions,
  type ExportFormat,
  type ExportRange,
} from './agentExport';

const CSS = `
.zae-backdrop{position:fixed;inset:0;z-index:130;background:rgba(16,18,26,.44);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:var(--font-sans);color:var(--ink)}
.zae-modal{width:min(640px,100%);max-height:92vh;overflow-y:auto;background:var(--surface);border:1px solid var(--rule);border-radius:20px;box-shadow:0 28px 72px rgba(16,18,26,.28);display:flex;flex-direction:column}
.zae-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:22px 24px 16px;border-bottom:1px solid var(--divider)}
.zae-head h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.025em;display:flex;align-items:center;gap:9px}
.zae-head h2 .material-symbols-outlined{color:var(--burgundy);font-size:22px}
.zae-head p{margin:5px 0 0;font-size:12.5px;color:var(--ink-mute);line-height:1.45}
.zae-close{width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--ink-mute);display:grid;place-items:center;cursor:pointer;flex-shrink:0}
.zae-close:hover{background:var(--canvas-alt);color:var(--ink)}
.zae-body{padding:18px 24px 20px;display:flex;flex-direction:column;gap:18px}
.zae-label{display:block;font-size:10.5px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-mute);margin-bottom:8px}
.zae-seg{display:flex;flex-wrap:wrap;gap:6px}
.zae-pill{border:1px solid var(--rule);background:var(--surface);color:var(--ink-soft);border-radius:10px;padding:8px 13px;font-family:inherit;font-size:12.5px;font-weight:650;cursor:pointer;transition:all .15s}
.zae-pill:hover{border-color:var(--burgundy);color:var(--burgundy)}
.zae-pill.is-on{background:var(--active-control);border-color:var(--active-control);color:#fff}
.zae-formats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.zae-fmt{text-align:left;border:1px solid var(--rule);background:var(--surface);border-radius:12px;padding:11px 13px;cursor:pointer;font-family:inherit;transition:border-color .15s,background .15s,box-shadow .15s}
.zae-fmt:hover:not(.is-on){border-color:#9BB2CE;background:var(--surface-hover)}
.zae-fmt.is-on{border-color:var(--burgundy);background:light-dark(#F2F6FC,var(--selected));box-shadow:0 0 0 1px var(--burgundy)}
.zae-fmt strong{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:750;color:var(--ink);margin-bottom:3px}
.zae-fmt strong .material-symbols-outlined{font-size:16px;color:var(--burgundy)}
.zae-fmt span{display:block;font-size:11.5px;color:var(--ink-mute);line-height:1.4}
.zae-checks{display:flex;flex-direction:column;gap:9px}
.zae-check{display:flex;align-items:flex-start;gap:9px;font-size:12.5px;color:var(--ink-soft);cursor:pointer;user-select:none;line-height:1.4}
.zae-check input{accent-color:var(--burgundy);width:15px;height:15px;margin:2px 0 0;flex-shrink:0;cursor:pointer}
.zae-check small{display:block;font-size:11.2px;color:var(--ink-mute)}
.zae-diag{border:1px solid var(--border-card);background:light-dark(#F7F8FA,var(--paper-warm));border-radius:13px;padding:13px 14px;display:flex;flex-direction:column;gap:9px}
.zae-diag.is-err{border-color:var(--danger-border);background:var(--danger-soft);color:light-dark(#8F2E3B,var(--danger))}
.zae-diag-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:700}
.zae-diag-top span{display:inline-flex;align-items:center;gap:6px}
.zae-diag-top .material-symbols-outlined{font-size:16px}
.zae-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.zae-stat{background:var(--surface);border:1px solid var(--divider);border-radius:10px;padding:9px 10px}
.zae-stat b{display:block;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)}
.zae-stat span{display:block;font-size:10.5px;color:var(--ink-mute);margin-top:2px}
.zae-diag-note{font-size:11.5px;color:var(--ink-soft);line-height:1.45}
.zae-retry{border:1px solid light-dark(#E6C3C8,var(--danger-border));background:var(--surface);color:light-dark(#8F2E3B,var(--danger));border-radius:8px;padding:5px 10px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer}
.zae-retry:hover{background:light-dark(#FFF7F8,var(--danger-soft))}
.zae-privacy{display:flex;align-items:center;gap:7px;font-size:11.2px;color:var(--ink-mute)}
.zae-privacy .material-symbols-outlined{font-size:15px;color:var(--success)}
.zae-foot{display:flex;align-items:center;justify-content:flex-end;gap:9px;padding:14px 24px 20px;border-top:1px solid var(--divider);flex-wrap:wrap}
.zae-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:11px;padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:background .15s,border-color .15s}
.zae-btn .material-symbols-outlined{font-size:17px}
.zae-btn.ghost{border:1px solid var(--rule);background:var(--surface);color:var(--ink-soft)}
.zae-btn.ghost:hover:not(:disabled){border-color:var(--burgundy);color:var(--burgundy)}
.zae-btn.primary{border:0;background:var(--button-blue);color:#fff;box-shadow:var(--shadow-cta)}
.zae-btn.primary:hover:not(:disabled){background:var(--button-blue-hover)}
.zae-btn:disabled{opacity:.55;cursor:default}
@media(max-width:560px){
  .zae-formats{grid-template-columns:1fr}
  .zae-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .zae-head,.zae-body,.zae-foot{padding-left:16px;padding-right:16px}
}
`;

const RANGE_OPTS: Array<{ value: ExportRange; label: string }> = [
  { value: 7, label: '7 dní' },
  { value: 30, label: '30 dní' },
  { value: 90, label: '90 dní' },
  { value: 'all', label: 'Vše od 6. 10.' },
];

const FORMAT_OPTS: Array<{ value: ExportFormat; label: string; icon: string; desc: string }> = [
  { value: 'souhrn', label: 'Souhrn JSON', icon: 'summarize', desc: 'Kompaktní tabulky, kvalita dat a katalog. Ideální do kontextu LLM.' },
  { value: 'vse', label: 'Vše JSON', icon: 'data_object', desc: 'Kompletní schema v2 včetně všech anonymních návštěv a událostí.' },
  { value: 'jsonl', label: 'JSONL', icon: 'view_stream', desc: 'Řádek = meta nebo 1 návštěva. Skvělé pro Python / Code Interpreter.' },
  { value: 'markdown', label: 'Markdown brief', icon: 'description', desc: 'Stručný český přehled připravený ke zkopírování přímo do chatu.' },
];

const kb = (text: string) => {
  const bytes = new Blob([text]).size;
  return bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export interface AgentExportModalProps {
  open: boolean;
  onClose: () => void;
  defaultRange?: ExportRange;
  onNotify?: (msg: string, err?: boolean) => void;
}

export function AgentExportModal({ open, onClose, defaultRange = 30, onNotify }: AgentExportModalProps) {
  const [range, setRange] = React.useState<ExportRange>(defaultRange);
  const [format, setFormat] = React.useState<ExportFormat>('souhrn');
  const [excludeBots, setExcludeBots] = React.useState(false);
  const [includeContext, setIncludeContext] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [inputs, setInputs] = React.useState<Awaited<ReturnType<typeof loadAgentExportInputs>> | null>(null);
  const [copied, setCopied] = React.useState(false);

  const load = React.useCallback(async (r: ExportRange, ctx: boolean) => {
    setLoading(true);
    setError('');
    try {
      const res = await loadAgentExportInputs({ range: r, includeContext: ctx });
      setInputs(res);
    } catch (e: any) {
      setInputs(null);
      setError(e?.message || 'Data pro export se nepodařilo načíst.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;
    setCopied(false);
    load(range, includeContext);
  }, [open, range, includeContext, load]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const built = React.useMemo(() => {
    if (!inputs) return null;
    const opts: AgentExportOptions = { range, format, excludeBots, includeContext };
    const data = buildAgentExport(inputs, opts) as Record<string, any>;
    const serialized = serializeAgentExport(data, format);
    return { data, serialized };
  }, [inputs, range, format, excludeBots, includeContext]);

  if (!open) return null;

  const kd = built?.data.kvalitaDat;
  const canExport = !!built && !loading && !error;

  const handleDownload = () => {
    if (!built) return;
    const tag = range === 'all' ? 'vse' : `${range}d`;
    const today = new Date().toISOString().slice(0, 10);
    triggerDownload(built.serialized.content, built.serialized.mime, `zuzapragtour-pro-agenta-${format}-${tag}-${today}.${built.serialized.ext}`);
    onNotify?.('Export pro agenta byl stažen.');
    onClose();
  };

  const handleCopy = async () => {
    if (!built) return;
    try {
      await navigator.clipboard.writeText(built.serialized.content);
      setCopied(true);
      onNotify?.(format === 'markdown' ? 'Markdown brief zkopírován do schránky.' : 'Export zkopírován do schránky.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Kopírování do schránky se nepodařilo.', true);
    }
  };

  return (
    <div className="zae-backdrop" onClick={onClose}>
      <style>{CSS}</style>
      <div className="zae-modal" role="dialog" aria-modal="true" aria-labelledby="zae-title" onClick={(e) => e.stopPropagation()}>
        <div className="zae-head">
          <div>
            <h2 id="zae-title">
              <span className="material-symbols-outlined" aria-hidden="true">smart_toy</span>
              Export pro AI agenta
            </h2>
            <p>Anonymní schema v2 s diagnostikou kvality dat, detekcí botů a předpočítanými tabulkami.</p>
          </div>
          <button type="button" className="zae-close" onClick={onClose} aria-label="Zavřít">
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </div>

        <div className="zae-body">
          <div>
            <span className="zae-label">Období</span>
            <div className="zae-seg" role="group" aria-label="Období exportu">
              {RANGE_OPTS.map((o) => (
                <button
                  type="button"
                  key={String(o.value)}
                  className={`zae-pill ${range === o.value ? 'is-on' : ''}`}
                  aria-pressed={range === o.value}
                  onClick={() => setRange(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="zae-label">Formát</span>
            <div className="zae-formats" role="group" aria-label="Formát exportu">
              {FORMAT_OPTS.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  className={`zae-fmt ${format === o.value ? 'is-on' : ''}`}
                  aria-pressed={format === o.value}
                  onClick={() => { setFormat(o.value); setCopied(false); }}
                >
                  <strong><span className="material-symbols-outlined" aria-hidden="true">{o.icon}</span>{o.label}</strong>
                  <span>{o.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="zae-checks">
            <label className="zae-check">
              <input type="checkbox" checked={excludeBots} onChange={(e) => setExcludeBots(e.target.checked)} />
              <span>
                Vynechat podezřelé boty a špičky bez kontaktů
                <small>Pokud vypnuto, zůstanou v datech s příznakem <code>podezreniBot</code>.</small>
              </span>
            </label>
            <label className="zae-check">
              <input type="checkbox" checked={includeContext} onChange={(e) => setIncludeContext(e.target.checked)} />
              <span>
                Přiložit výsledky ukončeného A/B testu a souhrn Google hodnocení
                <small>Pouze agregovaná čísla (rating, počet recenzí), bez jmen či textů.</small>
              </span>
            </label>
          </div>

          {error ? (
            <div className="zae-diag is-err" role="alert">
              <div className="zae-diag-top">
                <span><span className="material-symbols-outlined" aria-hidden="true">error</span>Data se nepodařilo načíst</span>
                <button type="button" className="zae-retry" onClick={() => load(range, includeContext)}>Zkusit znovu</button>
              </div>
              <div className="zae-diag-note">{error}</div>
            </div>
          ) : loading || !kd ? (
            <div className="zae-diag">
              <div className="zae-diag-top">
                <span><span className="material-symbols-outlined" aria-hidden="true">hourglass_top</span>Načítám data a kontroluji kvalitu…</span>
              </div>
            </div>
          ) : (
            <div className="zae-diag">
              <div className="zae-diag-top">
                <span><span className="material-symbols-outlined" aria-hidden="true">verified</span>Připraveno k exportu</span>
                <span style={{ color: 'var(--ink-mute)', fontWeight: 600 }}>{kb(built!.serialized.content)}</span>
              </div>
              <div className="zae-stats">
                <div className="zae-stat"><b>{kd.navstevyVeExportu}</b><span>návštěv v souboru</span></div>
                <div className="zae-stat"><b>{kd.podezreleNavstevy}</b><span>podezřelých</span></div>
                <div className="zae-stat"><b>{kd.pocetChybejicichDnu}</b><span>dnů bez návštěv</span></div>
                <div className="zae-stat"><b>{kd.pokrytiCasemNaStrance.podilZmerenoPct} %</b><span>čas změřen</span></div>
              </div>
              <div className="zae-diag-note">
                Katalog: {kd.katalogNacten ? `${kd.pocetClankuVKatalogu} článků, ${kd.pocetProhlidekVKatalogu} prohlídek` : 'není načten'}
                {includeContext ? ` · A/B test: ${kd.abTestStav} · Google recenze: ${kd.googleRecenzeStav}` : ''}
              </div>
            </div>
          )}

          <div className="zae-privacy">
            <span className="material-symbols-outlined" aria-hidden="true">shield</span>
            Anonymní data: bez IP adres, cookies, jmen, e-mailů, textů poptávek i náhodných ID návštěv.
          </div>
        </div>

        <div className="zae-foot">
          <button type="button" className="zae-btn ghost" onClick={onClose}>Zavřít</button>
          <button type="button" className="zae-btn ghost" disabled={!canExport} onClick={handleCopy}>
            <span className="material-symbols-outlined" aria-hidden="true">{copied ? 'check' : 'content_copy'}</span>
            {copied ? 'Zkopírováno' : 'Kopírovat'}
          </button>
          <button type="button" className="zae-btn primary" disabled={!canExport} onClick={handleDownload}>
            <span className="material-symbols-outlined" aria-hidden="true">download</span>
            Stáhnout {format === 'markdown' ? '.md' : format === 'jsonl' ? '.jsonl' : '.json'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AgentExportModal;
