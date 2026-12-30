import React from 'react';

export interface WaPlacePreviewData {
  label: string;
  area: string;
  areaName: string;
  page: string;
  pageName: string;
  kind: string;
  clicks: number;
  mobile: number;
  desktop: number;
  share: string;
  rate: string;
}

type PageKind = 'home' | 'tour' | 'article' | 'form' | 'other';
type Device = 'm' | 'd';

function getPageKind(page: string): PageKind {
  if (page === '/') return 'home';
  if (page.startsWith('/tours/')) return 'tour';
  if (page.startsWith('/blog/')) return 'article';
  if (page === '/book' || page === '/contact') return 'form';
  return 'other';
}

interface ZoneSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  aliases: string[];
  sticky?: boolean;
  pill?: boolean;
}

/**
 * Schematic layout of each page template so Zuzana can immediately see WHERE
 * on the screen a WhatsApp link lives (desktop or mobile).
 */
function getZones(kind: PageKind, device: Device): { W: number; H: number; zones: ZoneSpec[] } {
  if (device === 'm') {
    const W = 120;
    const H = 204;
    if (kind === 'tour') {
      return {
        W, H,
        zones: [
          { id: 'header', label: 'Hlavička', x: 8, y: 10, w: 104, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
          { id: 'hero', label: 'Hero nahoře', x: 8, y: 28, w: 104, h: 42, aliases: ['hero', 'top'] },
          { id: 'booking-card', label: 'Rezervační karta', x: 8, y: 74, w: 104, h: 36, aliases: ['booking-card', 'float-card'] },
          { id: 'main', label: 'Popis prohlídky', x: 8, y: 114, w: 104, h: 30, aliases: ['main', 'gallery', 'tripadvisor', 'reviews', 'allreviews', 'related-tours'] },
          { id: 'footer', label: 'Patička', x: 8, y: 148, w: 104, h: 20, aliases: ['footer', 'closing-cta'] },
          { id: 'sticky-bar', label: 'Lišta dole (mobil)', x: 8, y: 172, w: 104, h: 22, aliases: ['sticky-bar', 'mobile-bar', 'float-chip', 'mobile-inline'], sticky: true },
        ],
      };
    }
    if (kind === 'article') {
      return {
        W, H,
        zones: [
          { id: 'header', label: 'Hlavička', x: 8, y: 10, w: 104, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
          { id: 'hero', label: 'Úvod článku', x: 8, y: 28, w: 104, h: 26, aliases: ['hero', 'top'] },
          { id: 'article', label: 'Text článku', x: 8, y: 58, w: 104, h: 48, aliases: ['article', 'main', 'mobile-inline'] },
          { id: 'article-cta', label: 'Box pod článkem', x: 8, y: 110, w: 104, h: 28, aliases: ['article-cta', 'closing-cta', 'blog-promo', 'float-card'] },
          { id: 'footer', label: 'Patička / zdroje', x: 8, y: 142, w: 104, h: 26, aliases: ['footer', 'related', 'sources'] },
          { id: 'mobile-bar', label: 'Lišta dole (mobil)', x: 8, y: 172, w: 104, h: 22, aliases: ['sticky-bar', 'mobile-bar', 'float-chip'], sticky: true },
        ],
      };
    }
    if (kind === 'form') {
      return {
        W, H,
        zones: [
          { id: 'header', label: 'Hlavička', x: 8, y: 10, w: 104, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
          { id: 'contact-direct', label: 'Přímý kontakt', x: 8, y: 28, w: 104, h: 32, aliases: ['contact-direct', 'hero', 'top'] },
          { id: 'form', label: 'Formulář', x: 8, y: 64, w: 104, h: 78, aliases: ['form', 'booking', 'contact', 'anfrage', 'main'] },
          { id: 'footer', label: 'Patička', x: 8, y: 146, w: 104, h: 22, aliases: ['footer', 'closing-cta'] },
          { id: 'sticky-bar', label: 'Lišta dole (mobil)', x: 8, y: 172, w: 104, h: 22, aliases: ['sticky-bar', 'mobile-bar', 'float-chip'], sticky: true },
        ],
      };
    }
    return {
      W, H,
      zones: [
        { id: 'header', label: 'Hlavička', x: 8, y: 10, w: 104, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
        { id: 'hero', label: 'Hero nahoře', x: 8, y: 28, w: 104, h: 46, aliases: ['hero', 'top'] },
        { id: 'tours', label: 'Prohlídky', x: 8, y: 78, w: 104, h: 30, aliases: ['tours', 'touren', 'fuer-wen', 'tour-altstadt', 'tour-burg', 'tour-erbe', 'tour-havel', 'tour-versteckt', 'tour-individuell'] },
        { id: 'reviews', label: 'Recenze / O Zuzaně', x: 8, y: 112, w: 104, h: 24, aliases: ['reviews', 'stimmen', 'allreviews', 'about', 'zuzana', 'gallery', 'main'] },
        { id: 'closing-cta', label: 'Závěrečná výzva', x: 8, y: 140, w: 104, h: 20, aliases: ['closing-cta', 'anfrage', 'blog-promo', 'footer'] },
        { id: 'sticky-bar', label: 'Lišta dole (mobil)', x: 8, y: 172, w: 104, h: 22, aliases: ['sticky-bar', 'mobile-bar', 'float-chip'], sticky: true },
      ],
    };
  }

  // Desktop wireframe
  const W = 220;
  const H = 148;
  if (kind === 'tour') {
    return {
      W, H,
      zones: [
        { id: 'header', label: 'Hlavička', x: 8, y: 8, w: 204, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
        { id: 'hero', label: 'Hero nahoře', x: 8, y: 26, w: 136, h: 42, aliases: ['hero', 'top'] },
        { id: 'booking-card', label: 'Rezervační karta', x: 150, y: 26, w: 62, h: 72, aliases: ['booking-card', 'float-card', 'float-chip'] },
        { id: 'main', label: 'Popis a recenze', x: 8, y: 72, w: 136, h: 46, aliases: ['main', 'gallery', 'reviews', 'allreviews', 'tripadvisor', 'related-tours'] },
        { id: 'footer', label: 'Patička', x: 8, y: 122, w: 204, h: 18, aliases: ['footer', 'closing-cta', 'sticky-bar', 'mobile-bar'] },
      ],
    };
  }
  if (kind === 'article') {
    return {
      W, H,
      zones: [
        { id: 'header', label: 'Hlavička', x: 8, y: 8, w: 204, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
        { id: 'article', label: 'Text článku', x: 8, y: 26, w: 140, h: 64, aliases: ['article', 'hero', 'top', 'main', 'mobile-inline'] },
        { id: 'float-card', label: 'Plovoucí karta', x: 154, y: 26, w: 58, h: 52, aliases: ['float-card', 'float-chip', 'booking-card', 'blog-promo'] },
        { id: 'article-cta', label: 'Box pod článkem', x: 8, y: 94, w: 140, h: 24, aliases: ['article-cta', 'closing-cta', 'related', 'sources'] },
        { id: 'footer', label: 'Patička', x: 8, y: 122, w: 204, h: 18, aliases: ['footer', 'sticky-bar', 'mobile-bar'] },
      ],
    };
  }
  if (kind === 'form') {
    return {
      W, H,
      zones: [
        { id: 'header', label: 'Hlavička', x: 8, y: 8, w: 204, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
        { id: 'contact-direct', label: 'Přímý kontakt', x: 8, y: 26, w: 72, h: 90, aliases: ['contact-direct', 'hero', 'top'] },
        { id: 'form', label: 'Formulář', x: 86, y: 26, w: 126, h: 90, aliases: ['form', 'booking', 'contact', 'anfrage', 'main'] },
        { id: 'footer', label: 'Patička', x: 8, y: 122, w: 204, h: 18, aliases: ['footer', 'closing-cta', 'sticky-bar', 'mobile-bar'] },
      ],
    };
  }
  return {
    W, H,
    zones: [
      { id: 'header', label: 'Hlavička', x: 8, y: 8, w: 204, h: 14, aliases: ['header', 'nav', 'mobile-menu'] },
      { id: 'hero', label: 'Hero nahoře', x: 8, y: 26, w: 204, h: 36, aliases: ['hero', 'top'] },
      { id: 'tours', label: 'Seznam prohlídek', x: 8, y: 66, w: 132, h: 28, aliases: ['tours', 'touren', 'fuer-wen', 'tour-altstadt', 'tour-burg', 'tour-erbe', 'tour-havel', 'tour-versteckt', 'tour-individuell'] },
      { id: 'reviews', label: 'Recenze / O Zuzaně', x: 146, y: 66, w: 66, h: 28, aliases: ['reviews', 'stimmen', 'allreviews', 'about', 'zuzana', 'gallery', 'main'] },
      { id: 'closing-cta', label: 'Závěrečná výzva', x: 8, y: 98, w: 204, h: 20, aliases: ['closing-cta', 'anfrage', 'blog-promo', 'float-card', 'float-chip'] },
      { id: 'footer', label: 'Patička', x: 8, y: 122, w: 204, h: 18, aliases: ['footer', 'sticky-bar', 'mobile-bar'] },
    ],
  };
}

function findActiveZone(zones: ZoneSpec[], area: string): ZoneSpec | null {
  const exact = zones.find((z) => z.id === area || z.aliases.includes(area));
  if (exact) return exact;
  return zones.find((z) => z.id === 'main' || z.id === 'article' || z.id === 'closing-cta') || zones[1] || null;
}

function WireframeSvg({
  kind,
  device,
  area,
  detailed = false,
}: {
  kind: PageKind;
  device: Device;
  area: string;
  detailed?: boolean;
}) {
  const { W, H, zones } = getZones(kind, device);
  const active = findActiveZone(zones, area);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        borderRadius: device === 'm' ? (detailed ? 16 : 6) : detailed ? 10 : 5,
        background: 'light-dark(#F8F9FB,var(--paper-warm))',
        border: `${detailed ? 1.5 : 1}px solid light-dark(#D5DAE3,var(--border-control))`,
      }}
      aria-hidden="true"
    >
      {/* Background page skeleton */}
      {zones.map((z) => {
        const isHit = active && active.id === z.id;
        return (
          <g key={z.id}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              rx={detailed ? 5 : 2.5}
              fill={isHit ? (detailed ? 'light-dark(#D9F3E9,var(--success-soft))' : 'light-dark(#B7E9D6,#226253)') : 'light-dark(#ECEFF4,var(--canvas-alt))'}
              stroke={isHit ? 'var(--success)' : 'light-dark(#DCE1E9,var(--border-control))'}
              strokeWidth={isHit ? (detailed ? 2 : 1.8) : 0.7}
            />
            {isHit && (() => {
              const pillW = Math.max(12, Math.min(z.w - (z.w > 50 ? 14 : 6), detailed ? 68 : 24));
              const pillH = detailed ? 15 : 6.5;
              const pillX = z.x + (z.w - pillW) / 2;
              const pillY = z.y + (z.h - pillH) / 2 + (detailed && z.h >= 34 ? 4 : 0);
              return (
                <>
                  <rect
                    x={pillX}
                    y={pillY}
                    width={pillW}
                    height={pillH}
                    rx={pillH / 2}
                    fill="var(--success)"
                  />
                  {detailed && (
                    <text
                      x={pillX + pillW / 2}
                      y={pillY + pillH / 2 + 2.6}
                      textAnchor="middle"
                      fontSize="7.2"
                      fontWeight="700"
                      fill="light-dark(#FFFFFF,var(--surface-dark))"
                      fontFamily="Inter, sans-serif"
                    >
                      WhatsApp
                    </text>
                  )}
                </>
              );
            })()}
            {detailed && !isHit && z.h >= 14 && (
              <text
                x={z.x + 6}
                y={z.y + z.h / 2 + 2.5}
                fontSize="6.5"
                fontWeight="600"
                fill="light-dark(#7D8492,var(--ink-mute))"
                fontFamily="Inter, sans-serif"
              >
                {z.label}
              </text>
            )}
            {detailed && isHit && z.h >= 28 && (
              <text
                x={z.x + z.w - 6}
                y={z.y + 11}
                textAnchor="end"
                fontSize="6.3"
                fontWeight="700"
                fill="var(--success-text)"
                fontFamily="Inter, sans-serif"
              >
                {z.label}
              </text>
            )}
          </g>
        );
      })}
      {/* Tiny phone speaker notch on mobile detailed */}
      {device === 'm' && detailed && (
        <rect x={W / 2 - 14} y={3} width={28} height={3.2} rx={1.6} fill="light-dark(#C6CBD4,var(--stone-300))" />
      )}
    </svg>
  );
}

/** Compact inline preview thumbnail for each row of "Kde na WhatsApp klikají". */
export function WaPlaceThumb({
  page,
  area,
  device,
  onClick,
  title,
}: {
  page: string;
  area: string;
  device: Device;
  onClick?: () => void;
  title?: string;
}) {
  const kind = getPageKind(page);
  const w = device === 'm' ? 30 : 58;
  const h = device === 'm' ? 48 : 39;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={title || 'Zvětšit náhled umístění tlačítka'}
      style={{
        width: 66,
        height: 52,
        padding: 2,
        border: '1px solid var(--border-card)',
        borderRadius: 10,
        background: 'var(--surface)',
        display: 'grid',
        placeItems: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'border-color .15s, transform .15s',
      }}
      className="zkd-h14"
    >
      <div style={{ width: w, height: h }}>
        <WireframeSvg kind={kind} device={device} area={area} />
      </div>
    </button>
  );
}

const MODAL_CSS = `
.zwp-bg{position:fixed;inset:0;z-index:135;background:rgba(16,18,26,.46);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:var(--font-sans);color:var(--ink)}
.zwp-card{width:min(680px,100%);max-height:92vh;overflow-y:auto;background:var(--surface);border:1px solid var(--border-card);border-radius:20px;box-shadow:0 28px 72px rgba(16,18,26,.28);display:flex;flex-direction:column}
.zwp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:20px 24px 15px;border-bottom:1px solid var(--divider)}
.zwp-head h3{margin:0;font-size:18px;font-weight:800;letter-spacing:-.025em;display:flex;align-items:center;gap:8px}
.zwp-head h3 .dot{width:10px;height:10px;border-radius:50%;background:var(--success);box-shadow:0 0 0 4px var(--success-soft)}
.zwp-head p{margin:4px 0 0;font-size:12.5px;color:var(--caption)}
.zwp-close{width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--caption);display:grid;place-items:center;cursor:pointer;flex-shrink:0}
.zwp-close:hover{background:var(--canvas-alt);color:var(--ink)}
.zwp-body{padding:18px 24px 20px;display:grid;grid-template-columns:minmax(220px,1.15fr) minmax(200px,1fr);gap:20px;align-items:start}
.zwp-stage{background:light-dark(#F4F6F9,var(--canvas-mute));border:1px solid var(--border-card);border-radius:16px;padding:18px;display:flex;flex-direction:column;align-items:center;gap:12px}
.zwp-toggle{display:inline-flex;background:light-dark(#E8EBF0,var(--canvas-mute));border-radius:9px;padding:3px;gap:2px}
.zwp-toggle button{border:0;background:transparent;border-radius:7px;padding:5px 11px;font-family:inherit;font-size:11.5px;font-weight:700;color:var(--caption);cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.zwp-toggle button.is-on{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.zwp-toggle .material-symbols-outlined{font-size:15px}
.zwp-frame-m{width:176px;height:298px}
.zwp-frame-d{width:100%;aspect-ratio:220 / 148;max-width:340px}
.zwp-shot{width:100%;max-height:298px;object-fit:contain;border-radius:10px;border:1px solid #DCE1E9;background:#fff}
.zwp-info{display:flex;flex-direction:column;gap:14px}
.zwp-badge{display:inline-flex;align-items:center;gap:6px;background:var(--success-soft);color:var(--success-text);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:750;width:fit-content}
.zwp-badge .material-symbols-outlined{font-size:15px}
.zwp-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.zwp-stat{border:1px solid var(--divider);background:var(--surface-hover);border-radius:11px;padding:9px 11px}
.zwp-stat b{display:block;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)}
.zwp-stat span{display:block;font-size:11px;color:var(--caption);margin-top:2px}
.zwp-meta{font-size:12px;color:light-dark(#555B67,var(--ink-soft));line-height:1.5;border-top:1px solid var(--divider);padding-top:12px}
.zwp-meta code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;background:var(--canvas-alt);padding:1px 5px;border-radius:4px;color:var(--ink);word-break:break-all}
.zwp-tip{font-size:11.3px;color:var(--caption);line-height:1.45;background:light-dark(#F7F8FA,var(--paper-warm));border:1px dashed light-dark(#D5DAE3,var(--border-control));border-radius:10px;padding:9px 11px}
.zwp-foot{display:flex;align-items:center;justify-content:flex-end;gap:9px;padding:13px 24px 18px;border-top:1px solid var(--divider);flex-wrap:wrap}
.zwp-btn{display:inline-flex;align-items:center;gap:6px;border-radius:10px;padding:9px 15px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:none}
.zwp-btn .material-symbols-outlined{font-size:16px}
.zwp-btn.ghost{border:1px solid var(--border-card);background:var(--surface);color:var(--ink-soft)}
.zwp-btn.ghost:hover{border-color:var(--link);color:var(--link)}
.zwp-btn.primary{border:0;background:#168568;color:#fff}
.zwp-btn.primary:hover{background:#116B53}
@media(max-width:600px){
  .zwp-body{grid-template-columns:1fr;padding:16px}
  .zwp-head,.zwp-foot{padding-left:16px;padding-right:16px}
}
`;

export function WaPlaceModal({
  item,
  onClose,
}: {
  item: WaPlacePreviewData | null;
  onClose: () => void;
}) {
  const defaultDev: Device = item && item.mobile >= item.desktop ? 'm' : 'd';
  const [dev, setDev] = React.useState<Device>(defaultDev);
  const [shotOk, setShotOk] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    if (!item) return;
    setDev(item.mobile >= item.desktop ? 'm' : 'd');
  }, [item]);

  const kind = item ? getPageKind(item.page) : 'home';
  const shotUrl = item ? `/assets/wa-previews/${kind}-${item.area}-${dev}.jpg` : '';

  React.useEffect(() => {
    if (!item) return;
    setShotOk(null);
    const img = new Image();
    img.onload = () => setShotOk(true);
    img.onerror = () => setShotOk(false);
    img.src = shotUrl;
  }, [item, shotUrl]);

  React.useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const liveUrl = `https://zuzapragtour.de${item.page}`;

  return (
    <div className="zwp-bg" onClick={onClose}>
      <style>{MODAL_CSS}</style>
      <div className="zwp-card" role="dialog" aria-modal="true" aria-labelledby="zwp-title" onClick={(e) => e.stopPropagation()}>
        <div className="zwp-head">
          <div>
            <h3 id="zwp-title">
              <span className="dot" aria-hidden="true" />
              {item.areaName}
            </h3>
            <p>{item.pageName} · {item.kind} · tlačítko „{item.label}“</p>
          </div>
          <button type="button" className="zwp-close" onClick={onClose} aria-label="Zavřít">
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </div>

        <div className="zwp-body">
          <div className="zwp-stage">
            <div className="zwp-toggle" role="group" aria-label="Zobrazení zařízení">
              <button type="button" className={dev === 'm' ? 'is-on' : ''} onClick={() => setDev('m')}>
                <span className="material-symbols-outlined" aria-hidden="true">smartphone</span>
                Mobil ({item.mobile})
              </button>
              <button type="button" className={dev === 'd' ? 'is-on' : ''} onClick={() => setDev('d')}>
                <span className="material-symbols-outlined" aria-hidden="true">computer</span>
                Počítač ({item.desktop})
              </button>
            </div>
            {shotOk ? (
              <img className="zwp-shot" src={shotUrl} alt={`Screenshot umístění ${item.areaName} na ${item.pageName}`} />
            ) : (
              <div className={dev === 'm' ? 'zwp-frame-m' : 'zwp-frame-d'}>
                <WireframeSvg kind={kind} device={dev} area={item.area} detailed />
              </div>
            )}
          </div>

          <div className="zwp-info">
            <div className="zwp-badge">
              <span className="material-symbols-outlined" aria-hidden="true">place</span>
              Zvýrazněno zeleně na stránce
            </div>

            <div className="zwp-stats">
              <div className="zwp-stat"><b>{item.clicks}</b><span>kliků celkem</span></div>
              <div className="zwp-stat"><b>{item.share}</b><span>podíl všech kliků</span></div>
              <div className="zwp-stat"><b>{item.mobile} · {item.desktop}</b><span>mobil · počítač</span></div>
              <div className="zwp-stat"><b>{item.rate}</b><span>klikne z návštěv</span></div>
            </div>

            <div className="zwp-meta">
              <div><strong>Stránka:</strong> <code>{item.page}</code></div>
              <div style={{ marginTop: 4 }}><strong>Oblast (tracking):</strong> <code>{item.area}</code></div>
            </div>

            {!shotOk && (
              <div className="zwp-tip">
                Zatím je zobrazené schéma umístění. Chceš-li reálný screenshot, stačí ho uložit jako{' '}
                <code>public/assets/wa-previews/{kind}-{item.area}-{dev}.jpg</code> a zobrazí se tady automaticky.
              </div>
            )}
          </div>
        </div>

        <div className="zwp-foot">
          <button type="button" className="zwp-btn ghost" onClick={onClose}>Zavřít</button>
          <a className="zwp-btn primary" href={liveUrl} target="_blank" rel="noopener noreferrer">
            Otevřít stránku na webu
            <span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default WaPlaceModal;
