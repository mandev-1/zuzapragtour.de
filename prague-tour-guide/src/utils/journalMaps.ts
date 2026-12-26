// ============================================================================
// journalMaps.ts — client-side hydration of journal map blocks.
//
// renderBlocks emits `<div class="jmap-wrap" data-jmap="<json>"><div class="jmap">`
// placeholders. After a journal article mounts, mountJournalMaps() turns each
// into a real Leaflet map (CARTO Positron tiles, numbered burgundy markers,
// optional dashed walking route) — matching the admin MapBuilder and the 0004
// reference. Leaflet is loaded once from CDN, so the static site keeps no npm
// dependency. `mode: 'embed'` renders a supplied iframe instead.
// ============================================================================

import { CARTO_ATTRIBUTION, CARTO_TILES } from '../config/maps';

interface JMapPoint {
  coord: [number, number];
  label?: string;
  note?: string;
}
interface JMapSpec {
  mode?: 'illustrated' | 'embed';
  route?: boolean;
  embedUrl?: string;
  points: JMapPoint[];
}

let leafletPromise: Promise<any> | null = null;

function loadLeaflet(): Promise<any> {
  const w = window as any;
  if (typeof window !== 'undefined' && w.L) return Promise.resolve(w.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    let s = document.getElementById('leaflet-js') as HTMLScriptElement | null;
    if (s && w.L) {
      resolve(w.L);
      return;
    }
    if (!s) {
      s = document.createElement('script');
      s.id = 'leaflet-js';
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      document.head.appendChild(s);
    }
    s.addEventListener('load', () => resolve(w.L));
    s.addEventListener('error', reject);
  });
  return leafletPromise;
}

const esc = (s: any) =>
  String(s == null ? '' : s).replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]
  );

function initMap(node: HTMLElement, spec: JMapSpec) {
  const L = (window as any).L;
  if (!L) return;
  const map = L.map(node, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
  L.tileLayer(CARTO_TILES, {
    attribution: CARTO_ATTRIBUTION,
    maxZoom: 19,
  }).addTo(map);

  const pts = spec.points || [];
  const latlngs: [number, number][] = [];
  pts.forEach((p, i) => {
    if (!p.coord) return;
    const icon = L.divIcon({
      className: 'jmark-wrap',
      html: '<span class="jmark">' + (i + 1) + '</span>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15],
    });
    L.marker(p.coord, { icon })
      .addTo(map)
      .bindPopup(
        '<span class="pop-t">' + (i + 1) + '. ' + esc(p.label) + '</span>' +
          (p.note ? '<span class="pop-n">' + esc(p.note) + '</span>' : '')
      );
    latlngs.push(p.coord);
  });

  if (spec.route && latlngs.length > 1) {
    L.polyline(latlngs, { color: '#6B1F2A', weight: 3, opacity: 0.85, dashArray: '1 9', lineCap: 'round' }).addTo(map);
  }
  if (latlngs.length > 1) map.fitBounds(latlngs, { padding: [45, 45], maxZoom: 16 });
  else if (latlngs.length === 1) map.setView(latlngs[0], 14);
  setTimeout(() => map.invalidateSize(), 60);
}

/** A separate, one-time request for each embed. Independent of statistics. */
function offerContent(host: HTMLElement, provider: string, de: boolean, load: () => void, video = false) {
  const box = document.createElement('div');
  box.className = 'external-content';
  box.dataset.noTrack = '';
  const info = document.createElement('span');
  info.textContent = de
    ? `Beim Laden erhält ${provider} Ihre IP-Adresse und Browserdaten. Der Anbieter kann Cookies setzen.`
    : `Loading this content shares your IP address and browser details with ${provider}. The provider may set cookies.`;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = video ? (de ? 'Video einmal laden' : 'Load video once') : (de ? 'Karte einmal laden' : 'Load map once');
  const privacy = document.createElement('a');
  privacy.href = '/privacy';
  privacy.textContent = de ? 'Datenschutz' : 'Privacy';
  box.append(info, button, privacy);
  button.onclick = () => { box.remove(); load(); };
  host.appendChild(box);
}

export function mountJournalMaps(root: HTMLElement | null, de: boolean) {
  if (!root) return;
  root.querySelectorAll<HTMLIFrameElement>('iframe[data-external-src]').forEach(frame => {
    const src = frame.dataset.externalSrc;
    const host = frame.parentElement;
    if (!src || !host || frame.dataset.offered) return;
    frame.dataset.offered = '1';
    const url = new URL(src, location.href);
    const video = /youtube(-nocookie)?\.com$/.test(url.hostname);
    const provider = url.origin === location.origin ? 'OpenStreetMap / unpkg' : url.hostname;
    frame.hidden = true;
    offerContent(host, provider, de, () => {
      frame.hidden = false;
      frame.src = src;
      frame.focus();
    }, video);
  });
  root.querySelectorAll<HTMLElement>('.jmap-wrap[data-jmap]').forEach(wrap => {
    const node = wrap.querySelector<HTMLElement>('.jmap');
    if (!node || wrap.dataset.jmapInit) return;
    let spec: JMapSpec;
    try { spec = JSON.parse(wrap.dataset.jmap || '{}'); } catch { return; }
    wrap.dataset.jmapInit = '1';
    const embed = spec.mode === 'embed' ? spec.embedUrl : null;
    offerContent(node, embed ? new URL(embed, location.href).hostname : 'CARTO / unpkg', de, () => {
      if (embed) {
        const f = document.createElement('iframe');
        f.className = 'jmap-iframe';
        f.src = embed;
        f.title = de ? 'Karte' : 'Map';
        node.appendChild(f);
      } else {
        loadLeaflet().then(() => initMap(node, spec)).catch(() => {
          node.textContent = de ? 'Die Karte konnte nicht geladen werden.' : 'The map could not be loaded.';
        });
      }
    });
  });
}
