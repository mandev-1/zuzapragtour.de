/**
 * "Pro agenta" (schema v2): anonymous, self-describing exports of zuzapragtour.de
 * analytics designed for AI agents — with explicit data-quality diagnostics,
 * heuristic bot flags, pre-computed analytical tables, catalog context, and
 * multiple output formats (summary JSON, full JSON, JSONL, Markdown brief).
 *
 * Privacy: no IPs, no cookies, no names, no e-mails, no enquiry texts, and no
 * random visit IDs (visits get sequential 1..N numbers inside each export).
 */
import StatsApi from './statsData';
import { getAbResults, getReviewInfo } from '../../../lib/api';

const Stats: any = StatsApi;

/** First day of own analytics. */
export const DATA_START = '2026-10-06';
/** First day hour, time on page, and scroll depth were recorded. */
export const ENGAGEMENT_START = '2026-10-07';
/** Homepage A/B test phase where A led to the form and B to WhatsApp on mobile. */
export const AB_PHASE_START = '2026-10-15';

export type ExportRange = 7 | 30 | 90 | 365 | 'all';
export type ExportFormat = 'souhrn' | 'vse' | 'jsonl' | 'markdown';

export interface AgentExportOptions {
  range: ExportRange;
  format: ExportFormat;
  excludeBots: boolean;
  includeContext: boolean;
}

interface RawEvent {
  k: 'page' | 'click' | 'copy' | 'enquiry';
  p: string;
  c?: string;
  l?: string;
  a?: string;
  at?: number;
  t?: number;
  tEst?: boolean;
  depth?: number;
  rawPath?: string;
  rawTour?: string;
  rawKind?: string;
  synth?: boolean;
}

interface RawVisit {
  id: string;
  day: number;
  hour: number;
  minute: number;
  start: number;
  dev: 'm' | 'd';
  ab?: string;
  ref?: string;
  ev: RawEvent[];
}

interface ExportInputs {
  ds: { visits: RawVisit[]; dates: Date[] };
  abTest?: Record<string, unknown>;
  abStatus: 'ok' | 'chyba' | 'vynechany';
  googleRecenze?: Record<string, unknown>;
  reviewsStatus: 'ok' | 'nenastaveno' | 'chyba' | 'vynechany';
}

const SRC_GROUP_LABEL: Record<string, string> = {
  search: 'vyhledavace',
  direct: 'primo',
  social: 'socialni_site',
  review: 'recenzni_weby',
  ai: 'ai_asistenti',
  other: 'ostatni',
};

const GOAL_MAP: Record<string, 'whatsapp' | 'email' | 'telefon'> = {
  whatsapp: 'whatsapp',
  email: 'email',
  phone: 'telefon',
};

const ABOUT = {
  web: 'zuzapragtour.de — soukromé prohlídky Prahy v němčině (hosté hlavně z DE, AT, CH); vybrané články/prohlídky mají i EN alias URL.',
  optOutVlastnichNavstev: 'https://zuzapragtour.de/?track=off',
  casovePasmo: 'Dny, hodiny a hodinová mapa návštěv jsou v pražském čase (Europe/Prague). Dny v abTest.dny jsou v UTC.',
  soukromi: 'Žádné IP adresy, žádné cookies, žádná jména, e-maily, texty poptávek ani náhodné ID návštěv. Návštěvy jsou číslovány sekvenčně 1..N jen v rámci tohoto souboru.',
  pojmy: {
    navsteva: 'Jedno načtení webu, obnovení stránky začíná novou návštěvu. Do 26. 12. 2026 jeden panel prohlížeče. Stejný člověk může vytvořit víc návštěv.',
    formular: 'Skutečně odeslaná poptávka (ověřená akce).',
    'whatsapp, email, telefon': 'Pouze klik na odkaz (neověřený záměr — web neví, zda člověk opravdu napsal nebo zavolal). Nezaměňovat s odeslaným formulářem.',
    'kopieEmail, kopieTelefon': 'Uživatel označil a zkopíroval e-mail nebo telefon. Není započítáno do sKontaktem, ale jde o silný signál záměru.',
    sKontaktem: 'Návštěva s alespoň jedním odeslaným formulářem nebo klikem na WhatsApp, e-mail či telefon.',
    sFormulare: 'Návštěva, která skutečně odeslala formulář.',
    sKlikemKontaktu: 'Návštěva s klikem na WhatsApp, e-mail nebo telefon (bez ohledu na formulář).',
    okamzityOdchod: 'Návštěva s nejvýše 1 zobrazenou stránkou a bez jakékoliv interakce (klik, kopie, formulář).',
    jazykUrl: 'Odvozeno z původních URL před sloučením aliasů: "de" = výchozí/německé URL, "en_alias" = nalezena EN varianta článku/prohlídky, "smisene" = obojí.',
    zdrojSkupina: 'Kategorie odkazující domény: vyhledavace, primo, socialni_site, recenzni_weby, ai_asistenti, ostatni.',
    varianta: 'a / b, prázdné = mimo test. Do 26. 12. 2026 na mobilu: A formulář, B WhatsApp. Potom na počítači sekce s prohlídkami: a = leporello, b = večerní scéna.',
    abTest: 'Vlastní počítadlo testu (UTC dny): visitor = unikátní prohlížeč, view = zobrazení úvodní stránky, form = klik na formulář (ne odeslání), enquiry = odeslaný formulář, m = mobil do 899 px, d = počítač.',
  },
  jakAnalyzovat: [
    'Nejdřív zkontroluj blok kvalitaDat (chybějící dny, pokrytí časem, podezřelé boty, stav katalogu).',
    'Nikdy neděl event-level počty kliků (whatsapp/email/telefon) počtem návštěv — pro míru kontaktu používej visit-level pole (sKontaktem, sFormulare, sKlikemKontaktu) a předpočítané *_Pct.',
    'Vyhodnocuj odeslané formuláře (formular) odděleně od kliků na WhatsApp/e-mail/telefon.',
    'Čísla jsou malá: rozdíl jednotek kontaktů může být náhoda. Zmiň velikost vzorku.',
    'Při hodnocení doby na stránce ber v potaz casOdhadnut (rozdíl do další stránky) a chybějící čas na poslední stránce.',
  ],
  zmenyNaWebu: [
    { den: DATA_START, zmena: 'Začátek vlastní anonymní statistiky.' },
    { den: ENGAGEMENT_START, zmena: 'Začala se měřit hodina návštěvy, čas na stránce a dočtenost článků.' },
    { den: AB_PHASE_START, zmena: 'A/B test na mobilu: varianta A vede na formulář, varianta B na WhatsApp. Starší data testu nejsou srovnatelná.' },
    { den: '2026-12-26', zmena: 'A/B test ukončen v kódu, na mobilu zůstává nová úvodní stránka (nahoře WhatsApp, v liště po posunutí telefon a formulář). Platí od nasazení veřejného webu.' },
    { den: '2026-12-26', zmena: 'Večer (asi 22:25) začal na počítači test sekce s prohlídkami (a = leporello, b = večerní scéna) a web počítal jen návštěvníky, kteří souhlasili v okně. Čísla z té doby jsou nízká.' },
    { den: '2026-12-26', zmena: 'Okno se souhlasem odstraněno: počítají se zase všichni kromě těch, kdo statistiku vypnuli. Návštěva je nově jedno načtení webu, takže jich může být víc než dřív. Platí od nasazení, které může být o něco později.' },
  ],
  coWebZatimNemeri: [
    'Země hosta (DE/AT/CH/CZ), jazyk prohlížeče a přesná šířka obrazovky (dnes jen mobil/počítač).',
    'UTM parametry kampaní a rozlišení zdroje nad rámec odkazující domény.',
    'Detail trychtýře uvnitř formuláře (začátek vyplňování, pole s odchodem, chyby validace).',
    'Data z Google Search Console / Bing Webmaster (dotazy, pozice, imprese).',
    'Skutečný obchodní výsledek poptávky (spam vs. potvrzená rezervace / tržba).',
  ],
};

const two = (n: number) => String(n).padStart(2, '0');
const isoDay = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const pct = (a: number, b: number) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
const avg = (arr: number[]) => (arr.length ? Number((arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(1)) : 0);
const median = (arr: number[]) => {
  if (!arr.length) return 0;
  const s = arr.slice().sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Number(((s[mid - 1] + s[mid]) / 2).toFixed(1));
};

const deviceLabel = (v: RawVisit) => (v.dev === 'm' ? 'mobil' : 'pocitac');
const srcGroupOf = (ref?: string) => SRC_GROUP_LABEL[Stats.srcGroup(ref || '')] || 'ostatni';
const isFormPage = (p: string) => p === '/book' || p === '/contact';
const pageKindOf = (p: string) => (p.startsWith('/blog/') ? 'clanek' : p.startsWith('/tours/') ? 'prohlidka' : p === '/' ? 'uvod' : isFormPage(p) ? 'formular' : 'ostatni');

function visitDurationSec(v: RawVisit): number {
  const reported = v.ev.filter((e) => e.k === 'page').reduce((s, e) => s + (e.t || 0), 0);
  if (reported > 0) return Math.round(reported);
  const maxAt = v.ev.reduce((m, e) => Math.max(m, e.at || 0), 0);
  return Math.round(maxAt);
}

function visitUrlLang(v: RawVisit): 'de' | 'en_alias' | 'smisene' {
  let hasAlias = false;
  let hasDe = false;
  for (const e of v.ev) {
    if (e.k !== 'page' && e.k !== 'click') continue;
    if (e.rawPath || e.rawTour) hasAlias = true;
    else if (e.k === 'page' && (e.p.startsWith('/blog/') || e.p.startsWith('/tours/'))) hasDe = true;
  }
  if (hasAlias && hasDe) return 'smisene';
  if (hasAlias) return 'en_alias';
  return 'de';
}

function detectVisitBotReasons(v: RawVisit): string[] {
  const reasons: string[] = [];
  const pages = v.ev.filter((e) => e.k === 'page');
  const dur = visitDurationSec(v);
  const hasAction = v.ev.some((e) => e.k === 'enquiry' || e.k === 'copy' || (e.k === 'click' && GOAL_MAP[e.c || '']));
  if (!hasAction && pages.length >= 4 && dur <= 5) {
    reasons.push('rychly_pruchod_4plus_stranek_do_5s');
  }
  if (!hasAction && pages.length >= 3 && pages.every((e) => !e.t)) {
    reasons.push('3plus_stranek_bez_casu');
  }
  if (v.ev.some((e) => e.synth)) {
    reasons.push('chybi_uvodni_zobrazeni');
  }
  return reasons;
}

function goalKeyOf(e: RawEvent): 'formular' | 'whatsapp' | 'email' | 'telefon' | undefined {
  if (e.k === 'enquiry') return 'formular';
  if (e.k === 'click' && e.c) return GOAL_MAP[e.c];
  return undefined;
}

function isContactEvent(e: RawEvent): boolean {
  return !!goalKeyOf(e);
}

interface AnalyzedVisit {
  n: number;
  v: RawVisit;
  den: string;
  zarizeni: 'mobil' | 'pocitac';
  zdroj: string;
  zdrojSkupina: string;
  jazykUrl: 'de' | 'en_alias' | 'smisene';
  pages: RawEvent[];
  durSec: number;
  bounce: boolean;
  hasForm: boolean;
  hasContactClick: boolean;
  hasContact: boolean;
  hasCopy: boolean;
  hasContent: boolean;
  openedForm: boolean;
  tours: string[];
  articles: string[];
  botReasons: string[];
  isBotDay?: boolean;
}

function summarizeGroup(items: AnalyzedVisit[]) {
  const out = {
    navstevy: items.length,
    okamzityOdchod: 0,
    sKontaktem: 0,
    sFormulare: 0,
    sKlikemKontaktu: 0,
    sKopii: 0,
    sProhlizenimObsahu: 0,
    sOtevrenimFormulare: 0,
    zobrazeniStranek: 0,
    formular: 0,
    whatsapp: 0,
    email: 0,
    telefon: 0,
    kopieEmail: 0,
    kopieTelefon: 0,
    miraKontaktuPct: 0,
    miraFormularePct: 0,
    miraOkamzitehoOdchoduPct: 0,
    prumerStranek: 0,
    medianSekund: 0,
    prumerSekund: 0,
  };
  const durs: number[] = [];
  for (const x of items) {
    if (x.bounce) out.okamzityOdchod++;
    if (x.hasContact) out.sKontaktem++;
    if (x.hasForm) out.sFormulare++;
    if (x.hasContactClick) out.sKlikemKontaktu++;
    if (x.hasCopy) out.sKopii++;
    if (x.hasContent) out.sProhlizenimObsahu++;
    if (x.openedForm) out.sOtevrenimFormulare++;
    out.zobrazeniStranek += x.pages.length;
    durs.push(x.durSec);
    for (const e of x.v.ev) {
      const g = goalKeyOf(e);
      if (g) out[g]++;
      if (e.k === 'copy') {
        if (e.c === 'email') out.kopieEmail++;
        else if (e.c === 'phone') out.kopieTelefon++;
      }
    }
  }
  out.miraKontaktuPct = pct(out.sKontaktem, out.navstevy);
  out.miraFormularePct = pct(out.sFormulare, out.navstevy);
  out.miraOkamzitehoOdchoduPct = pct(out.okamzityOdchod, out.navstevy);
  out.prumerStranek = out.navstevy ? Number((out.zobrazeniStranek / out.navstevy).toFixed(2)) : 0;
  out.medianSekund = median(durs);
  out.prumerSekund = avg(durs);
  return out;
}

function groupBy(items: AnalyzedVisit[], keyOf: (x: AnalyzedVisit) => string) {
  const by: Record<string, AnalyzedVisit[]> = {};
  for (const x of items) {
    const k = keyOf(x);
    (by[k] ??= []).push(x);
  }
  return Object.fromEntries(
    Object.entries(by)
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .map(([k, list]) => [k, summarizeGroup(list)]),
  );
}

function listIsoDays(from: string, to: string): string[] {
  const out: string[] = [];
  let t = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  while (t <= end) {
    out.push(new Date(t).toISOString().slice(0, 10));
    t += 864e5;
  }
  return out;
}

function eventRow(e: RawEvent) {
  if (e.k === 'page') {
    const row: Record<string, unknown> = {
      typ: 'stranka',
      po: e.at ?? 0,
      stranka: e.p,
      sekund: e.t ?? null,
      precteno: e.depth ?? null,
    };
    if (e.rawPath) row.puvodniStranka = e.rawPath;
    if (e.tEst) row.casOdhadnut = true;
    if (e.synth) row.synteticka = true;
    return row;
  }
  if (e.k === 'enquiry') {
    return { typ: 'formular', po: e.at ?? 0, stranka: e.p, prohlidka: e.l || '', misto: e.a || '' };
  }
  const row: Record<string, unknown> = {
    typ: e.k === 'copy' ? 'kopie' : 'klik',
    po: e.at ?? 0,
    stranka: e.p,
    druh: e.c || '',
    tlacitko: e.l || '',
    misto: e.a || '',
  };
  if (e.rawTour) row.puvodniProhlidka = e.rawTour;
  if (e.rawKind) row.neznamyTyp = e.rawKind;
  return row;
}

function computeRangeStart(range: ExportRange): string {
  if (range === 'all') return DATA_START;
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (range - 1));
  const candidate = isoDay(d);
  return candidate < DATA_START ? DATA_START : candidate;
}

export function buildAgentExport(inputs: ExportInputs, opts: AgentExportOptions) {
  const { ds, abTest, abStatus, googleRecenze, reviewsStatus } = inputs;
  const catalogMeta = Stats.getCatalogMeta();
  const today = isoDay(new Date());
  const rangeStart = computeRangeStart(opts.range);

  // 1) Load, filter by date range, sort chronologically, analyze every visit.
  const rawList = ds.visits
    .map((v) => ({ v, den: isoDay(ds.dates[v.day] || new Date()) }))
    .filter((x) => x.den >= rangeStart && x.den <= today)
    .sort((a, b) => a.v.start - b.v.start);

  const analyzedAll: AnalyzedVisit[] = rawList.map(({ v, den }, idx) => {
    const pages = v.ev.filter((e) => e.k === 'page');
    const hasForm = v.ev.some((e) => e.k === 'enquiry');
    const hasContactClick = v.ev.some((e) => e.k === 'click' && !!GOAL_MAP[e.c || '']);
    const hasCopy = v.ev.some((e) => e.k === 'copy');
    const bounce = pages.length <= 1 && v.ev.every((e) => e.k === 'page');
    const tours = Array.from(new Set(pages.filter((e) => e.p.startsWith('/tours/')).map((e) => e.p.slice(7))));
    const articles = Array.from(new Set(pages.filter((e) => e.p.startsWith('/blog/')).map((e) => e.p.slice(6))));
    const hasContent = tours.length > 0 || articles.length > 0;
    const openedForm = pages.some((e) => isFormPage(e.p));
    return {
      n: idx + 1,
      v,
      den,
      zarizeni: deviceLabel(v),
      zdroj: v.ref || 'přímo',
      zdrojSkupina: srcGroupOf(v.ref),
      jazykUrl: visitUrlLang(v),
      pages,
      durSec: visitDurationSec(v),
      bounce,
      hasForm,
      hasContactClick,
      hasContact: hasForm || hasContactClick,
      hasCopy,
      hasContent,
      openedForm,
      tours,
      articles,
      botReasons: detectVisitBotReasons(v),
    };
  });

  // 2) Detect suspicious daily spikes (e.g. bot crawls with 0 contacts).
  const byDayAll: Record<string, AnalyzedVisit[]> = {};
  for (const x of analyzedAll) (byDayAll[x.den] ??= []).push(x);
  const dayCounts = Object.values(byDayAll).map((list) => list.length);
  const medDaily = median(dayCounts);
  const spikeThreshold = Math.max(15, Math.round(medDaily * 2.5));
  const suspiciousDays: Array<{ den: string; navstevy: number; sKontaktem: number; duvod: string }> = [];
  for (const [den, list] of Object.entries(byDayAll).sort(([a], [b]) => a.localeCompare(b))) {
    const contacts = list.filter((x) => x.hasContact).length;
    if (list.length >= spikeThreshold && contacts === 0) {
      suspiciousDays.push({
        den,
        navstevy: list.length,
        sKontaktem: 0,
        duvod: `špička ${list.length} návštěv (medián ${medDaily}, práh ${spikeThreshold}) a 0 kontaktů`,
      });
      for (const x of list) {
        x.isBotDay = true;
        x.botReasons.push('podezrela_denni_spicka_0_kontaktu');
      }
    }
  }

  // Flag suspicious visits BEFORE optional filtering.
  const totalSuspiciousVisits = analyzedAll.filter((x) => x.botReasons.length > 0).length;
  const active = opts.excludeBots ? analyzedAll.filter((x) => x.botReasons.length === 0) : analyzedAll;

  // Re-number sequential anonymous visit indices cleanly.
  const activeIndexed = active.map((x, idx) => ({ ...x, n: idx + 1 }));

  // 3) Data quality diagnostics.
  const allRangeDays = listIsoDays(rangeStart, today);
  const missingDays = allRangeDays.filter((d) => !(byDayAll[d] && byDayAll[d].length > 0));
  let pvTotal = 0;
  let pvReported = 0;
  let pvEstimated = 0;
  let pvMissing = 0;
  let syntheticStarts = 0;
  let unknownEventTypes = 0;
  for (const x of activeIndexed) {
    for (const e of x.v.ev) {
      if (e.k === 'page') {
        pvTotal++;
        if (e.synth) syntheticStarts++;
        if (e.t && e.tEst) pvEstimated++;
        else if (e.t) pvReported++;
        else pvMissing++;
      } else if (e.rawKind) {
        unknownEventTypes++;
      }
    }
  }

  // 4) Daily summary map.
  const byDayActive: Record<string, AnalyzedVisit[]> = {};
  for (const x of activeIndexed) (byDayActive[x.den] ??= []).push(x);
  const podleDne: Record<string, Record<string, unknown>> = {};
  for (const [den, list] of Object.entries(byDayActive).sort(([a], [b]) => a.localeCompare(b))) {
    const s = summarizeGroup(list);
    const botCount = (byDayAll[den] || []).filter((x) => x.botReasons.length > 0).length;
    podleDne[den] = { ...s, podezreleNavstevy: botCount };
  }

  // 5) Articles performance (including 0-view catalog articles).
  const artStats: Record<string, {
    slug: string; titulek: string; kategorie: string; datumVydani: string;
    zobrazeni: number; vstupy: number; depthBuckets: [number, number, number, number];
    depthN: number; timeSum: number; timeN: number;
    klikProhlidka: number; klikPoptavka: number;
    sKontaktem: number; formular: number; whatsapp: number; email: number; telefon: number; kopie: number;
  }> = {};
  const ensureArt = (slug: string) => {
    if (!artStats[slug]) {
      const meta = (catalogMeta.articles || []).find((a: any) => a.slug === slug);
      artStats[slug] = {
        slug,
        titulek: meta?.title || slug,
        kategorie: meta?.cat || '',
        datumVydani: meta?.date || '',
        zobrazeni: 0, vstupy: 0, depthBuckets: [0, 0, 0, 0], depthN: 0, timeSum: 0, timeN: 0,
        klikProhlidka: 0, klikPoptavka: 0, sKontaktem: 0, formular: 0, whatsapp: 0, email: 0, telefon: 0, kopie: 0,
      };
    }
    return artStats[slug];
  };
  for (const a of catalogMeta.articles || []) ensureArt(a.slug);

  // 6) Tours performance (including 0-view catalog tours).
  const tourStats: Record<string, {
    slug: string; nazev: string; zobrazeni: number; navstevy: Set<number>; vstupy: number;
    casy: number[]; sKontaktem: Set<number>; poptavkyNaProhlidku: number;
    whatsapp: number; email: number; telefon: number;
  }> = {};
  const ensureTour = (slug: string) => {
    if (!tourStats[slug]) {
      const meta = (catalogMeta.tours || []).find((t: any) => t.slug === slug);
      tourStats[slug] = {
        slug, nazev: meta?.title || slug, zobrazeni: 0, navstevy: new Set(), vstupy: 0,
        casy: [], sKontaktem: new Set(), poptavkyNaProhlidku: 0, whatsapp: 0, email: 0, telefon: 0,
      };
    }
    return tourStats[slug];
  };
  for (const t of catalogMeta.tours || []) ensureTour(t.slug);

  // 7) Buttons / CTAs table (post-click attribution).
  const btnMap: Record<string, {
    druh: string; tlacitko: string; misto: string; stranka: string;
    kliky: number; mobil: number; pocitac: number;
    sKontaktemPotom: number; formularPotom: number; whatsappPotom: number; emailPotom: number; telefonPotom: number;
  }> = {};

  // 8) Form funnel table.
  const formStats = {
    otevreno: 0,
    odeslano: 0,
    jinyKontakt: 0,
    kopieBezOdeslani: 0,
    odesloJinam: 0,
    zavreloWeb: 0,
    podleFormulare: { '/book': 0, '/contact': 0 } as Record<string, number>,
    odeslanoPodleFormulare: { booking: 0, contact: 0 } as Record<string, number>,
    poptaneProhlidky: {} as Record<string, number>,
    casyOdeslano: [] as number[],
    casyNeodeslano: [] as number[],
  };
  const formVisited: AnalyzedVisit[] = [];

  // 9) Weekday × Hour heatmap (Prague time) + paths.
  const weekNames = ['po', 'ut', 'st', 'ct', 'pa', 'so', 'ne'];
  const heatVisits = Array.from({ length: 7 }, () => new Array(24).fill(0));
  const heatContacts = Array.from({ length: 7 }, () => new Array(24).fill(0));
  const pathsContact: Record<string, number> = {};
  const pathsNoContact: Record<string, number> = {};

  for (const x of activeIndexed) {
    const ev = x.v.ev;
    // Next contact goal from position i onward.
    const nextGoal = new Array<ReturnType<typeof goalKeyOf>>(ev.length);
    let ng: ReturnType<typeof goalKeyOf>;
    for (let i = ev.length - 1; i >= 0; i--) {
      const g = goalKeyOf(ev[i]);
      if (g) ng = g;
      nextGoal[i] = ng;
    }

    // Heatmap
    const dateObj = ds.dates[x.v.day];
    if (dateObj && x.v.hour != null) {
      const wd = (dateObj.getDay() + 6) % 7;
      heatVisits[wd][x.v.hour]++;
      if (x.hasContact) heatContacts[wd][x.v.hour]++;
    }

    // Unique paths
    const steps: string[] = [];
    let firstGoal: ReturnType<typeof goalKeyOf>;
    const seenArt = new Set<string>();
    const seenTour = new Set<string>();

    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      const ngHere = nextGoal[i];
      if (!firstGoal && isContactEvent(e)) firstGoal = goalKeyOf(e);

      if (e.k === 'page') {
        if (!firstGoal && steps[steps.length - 1] !== e.p) steps.push(e.p);
        if (e.p.startsWith('/blog/')) {
          const slug = e.p.slice(6);
          const as = ensureArt(slug);
          if (!seenArt.has(slug)) {
            seenArt.add(slug);
            as.zobrazeni++;
            if (i === 0) as.vstupy++;
            if (ngHere) {
              as.sKontaktem++;
              as[ngHere]++;
            }
          }
          if (e.depth && e.depth >= 25 && e.depth <= 100) {
            const b = Math.min(3, Math.max(0, Math.floor(e.depth / 25) - 1));
            as.depthBuckets[b]++;
            as.depthN++;
          }
          if (e.t) {
            as.timeSum += e.t;
            as.timeN++;
          }
        }
        if (e.p.startsWith('/tours/')) {
          const slug = e.p.slice(7);
          const ts = ensureTour(slug);
          ts.zobrazeni++;
          ts.navstevy.add(x.n);
          if (i === 0) ts.vstupy++;
          if (e.t) ts.casy.push(e.t);
          if (!seenTour.has(slug)) {
            seenTour.add(slug);
            if (ngHere) {
              ts.sKontaktem.add(x.n);
              if (ngHere === 'whatsapp' || ngHere === 'email' || ngHere === 'telefon') ts[ngHere]++;
            }
          }
        }
      } else if (e.k === 'copy') {
        if (e.p.startsWith('/blog/')) ensureArt(e.p.slice(6)).kopie++;
      } else if (e.k === 'enquiry') {
        const tourLabel = e.l || '(bez prohlídky)';
        formStats.poptaneProhlidky[tourLabel] = (formStats.poptaneProhlidky[tourLabel] || 0) + 1;
        if (e.a) formStats.odeslanoPodleFormulare[e.a] = (formStats.odeslanoPodleFormulare[e.a] || 0) + 1;
        const matchTour = Object.values(tourStats).find((t) => t.nazev === e.l || t.slug === e.l);
        if (matchTour) matchTour.poptavkyNaProhlidku++;
      } else if (e.k === 'click') {
        if (e.p.startsWith('/blog/')) {
          const as = ensureArt(e.p.slice(6));
          if (e.c === 'tour') as.klikProhlidka++;
          if (e.c === 'form') as.klikPoptavka++;
        }
        const bk = `${e.c || 'button'}\t${e.l || ''}\t${e.a || ''}\t${e.p}`;
        const bm = btnMap[bk] || (btnMap[bk] = {
          druh: e.c || 'button',
          tlacitko: e.l || '',
          misto: e.a || '',
          stranka: e.p,
          kliky: 0, mobil: 0, pocitac: 0,
          sKontaktemPotom: 0, formularPotom: 0, whatsappPotom: 0, emailPotom: 0, telefonPotom: 0,
        });
        bm.kliky++;
        bm[x.zarizeni]++;
        if (ngHere && !GOAL_MAP[e.c || '']) {
          bm.sKontaktemPotom++;
          if (ngHere === 'formular') bm.formularPotom++;
          else if (ngHere === 'whatsapp') bm.whatsappPotom++;
          else if (ngHere === 'email') bm.emailPotom++;
          else if (ngHere === 'telefon') bm.telefonPotom++;
        }
      }
    }

    // Paths
    const squeezed = steps.length > 6 ? [...steps.slice(0, 2), '…', ...steps.slice(-3)] : steps;
    const pKey = (firstGoal ? [...squeezed, `✓ ${firstGoal}`] : squeezed).join(' › ');
    if (firstGoal) pathsContact[pKey] = (pathsContact[pKey] || 0) + 1;
    else pathsNoContact[pKey] = (pathsNoContact[pKey] || 0) + 1;

    // Form funnel
    const fi = ev.findIndex((e) => e.k === 'page' && isFormPage(e.p));
    if (fi >= 0) {
      formVisited.push(x);
      formStats.otevreno++;
      const fPage = ev[fi].p;
      formStats.podleFormulare[fPage] = (formStats.podleFormulare[fPage] || 0) + 1;
      const rest = ev.slice(fi + 1);
      const sent = rest.some((e) => e.k === 'enquiry');
      const direct = !sent && rest.some((e) => e.k === 'click' && !!GOAL_MAP[e.c || '']);
      const copied = !sent && ev.some((e) => e.k === 'copy');
      const fTime = ev[fi].t || 0;
      if (sent) {
        formStats.odeslano++;
        if (fTime) formStats.casyOdeslano.push(fTime);
      } else {
        if (fTime) formStats.casyNeodeslano.push(fTime);
        if (direct) formStats.jinyKontakt++;
        else if (rest.some((e) => e.k === 'page')) formStats.odesloJinam++;
        else formStats.zavreloWeb++;
        if (copied) formStats.kopieBezOdeslani++;
      }
    }
  }

  const peakOf = (m: number[][]) => {
    let best = { den: 'po', hodina: 0, pocet: 0 };
    m.forEach((row, wi) => row.forEach((val, hr) => {
      if (val > best.pocet) best = { den: weekNames[wi], hodina: hr, pocet: val };
    }));
    return best;
  };

  const podleClanku = Object.values(artStats)
    .sort((a, b) => b.sKontaktem - a.sKontaktem || b.zobrazeni - a.zobrazeni || a.slug.localeCompare(b.slug))
    .map((a) => ({
      slug: a.slug,
      titulek: a.titulek,
      kategorie: a.kategorie,
      datumVydani: a.datumVydani,
      zobrazeni: a.zobrazeni,
      vstupy: a.vstupy,
      prumerSekund: a.timeN ? Math.round(a.timeSum / a.timeN) : null,
      doctenost25_50_75_100: a.depthBuckets,
      doCtenoDoKoncePct: a.depthN ? pct(a.depthBuckets[3], a.depthN) : null,
      klikProhlidka: a.klikProhlidka,
      klikPoptavka: a.klikPoptavka,
      sKontaktem: a.sKontaktem,
      miraKontaktuPct: pct(a.sKontaktem, a.zobrazeni),
      formular: a.formular,
      whatsapp: a.whatsapp,
      email: a.email,
      telefon: a.telefon,
      kopie: a.kopie,
    }));

  const podleProhlidky = Object.values(tourStats)
    .sort((a, b) => b.poptavkyNaProhlidku - a.poptavkyNaProhlidku || b.zobrazeni - a.zobrazeni || a.slug.localeCompare(b.slug))
    .map((t) => ({
      slug: t.slug,
      nazev: t.nazev,
      zobrazeni: t.zobrazeni,
      unikatniNavstevy: t.navstevy.size,
      vstupy: t.vstupy,
      medianSekund: t.casy.length ? median(t.casy) : null,
      sKontaktem: t.sKontaktem.size,
      miraKontaktuPct: pct(t.sKontaktem.size, t.navstevy.size),
      poptavkyNaProhlidku: t.poptavkyNaProhlidku,
      whatsapp: t.whatsapp,
      email: t.email,
      telefon: t.telefon,
    }));

  const podleTlacitka = Object.values(btnMap)
    .sort((a, b) => b.kliky - a.kliky)
    .slice(0, 120)
    .map((b) => ({
      ...b,
      jeSamKontakt: !!GOAL_MAP[b.druh],
      miraKontaktuPotomPct: GOAL_MAP[b.druh] ? null : pct(b.sKontaktemPotom, b.kliky),
    }));

  const phase = activeIndexed.filter((x) => x.den >= AB_PHASE_START);
  const variantKey = (x: AnalyzedVisit) => `${x.v.ab || 'mimo_test'} / ${x.zarizeni}`;
  const sortTop = (m: Record<string, number>, limit = 20) =>
    Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([cesta, pocet]) => ({ cesta, pocet }));

  const out: Record<string, unknown> = {
    schemaVersion: 2,
    vytvoreno: new Date().toISOString(),
    obdobi: {
      od: rangeStart,
      do: today,
      pocetDni: allRangeDays.length,
      rezim: opts.range === 'all' ? 'vse_od_zacatku' : `poslednich_${opts.range}_dni`,
      vynechanyPodezreliBoti: opts.excludeBots,
    },
    popis: ABOUT,
    kvalitaDat: {
      navstevyCelkemPredFiltrem: analyzedAll.length,
      navstevyVeExportu: activeIndexed.length,
      podezreleNavstevy: totalSuspiciousVisits,
      podezreleDny: suspiciousDays,
      chybejiciDnyBezNavstev: missingDays,
      pocetChybejicichDnu: missingDays.length,
      pokrytiCasemNaStrance: {
        zobrazeniCelkem: pvTotal,
        zmereno: pvReported,
        odhadnuto: pvEstimated,
        chybi: pvMissing,
        podilZmerenoPct: pct(pvReported, pvTotal),
      },
      syntetickeUvodniStranky: syntheticStarts,
      neznamyTypUdalosti: unknownEventTypes,
      katalogNacten: catalogMeta.loaded,
      pocetClankuVKatalogu: (catalogMeta.articles || []).length,
      pocetProhlidekVKatalogu: (catalogMeta.tours || []).length,
      abTestStav: abStatus,
      googleRecenzeStav: reviewsStatus,
    },
    souhrn: {
      celkem: summarizeGroup(activeIndexed),
      podleZarizeni: groupBy(activeIndexed, (x) => x.zarizeni),
      podleSkupinyZdroje: groupBy(activeIndexed, (x) => x.zdrojSkupina),
      podleZdroje: groupBy(activeIndexed, (x) => x.zdroj),
      podleVstupniStranky: groupBy(activeIndexed, (x) => x.pages[0]?.p || '/'),
      podleTypuVstupniStranky: groupBy(activeIndexed, (x) => pageKindOf(x.pages[0]?.p || '/')),
      podleJazykaUrl: groupBy(activeIndexed, (x) => x.jazykUrl),
      podleVarianty: groupBy(activeIndexed, variantKey),
      [`podleVariantyOd_${AB_PHASE_START}`]: groupBy(phase, variantKey),
      podleDne,
      podleClanku,
      podleProhlidky,
      podleTlacitka,
      formularTrychtyr: {
        otevreno: formStats.otevreno,
        odeslano: formStats.odeslano,
        miraDokonceniPct: pct(formStats.odeslano, formStats.otevreno),
        jinyKontakt: formStats.jinyKontakt,
        kopieBezOdeslani: formStats.kopieBezOdeslani,
        odesloJinam: formStats.odesloJinam,
        zavreloWeb: formStats.zavreloWeb,
        medianSekundOdeslano: median(formStats.casyOdeslano),
        medianSekundNeodeslano: median(formStats.casyNeodeslano),
        podleFormulare: formStats.podleFormulare,
        odeslanoPodleFormulare: formStats.odeslanoPodleFormulare,
        poptaneProhlidky: Object.fromEntries(Object.entries(formStats.poptaneProhlidky).sort((a, b) => b[1] - a[1])),
        podleZarizeni: groupBy(formVisited, (x) => x.zarizeni),
        podleSkupinyZdroje: groupBy(formVisited, (x) => x.zdrojSkupina),
      },
      hodinovaMapa: {
        dny: weekNames,
        spickaNavstevy: peakOf(heatVisits),
        spickaKontakty: peakOf(heatContacts),
        navstevy: Object.fromEntries(weekNames.map((d, i) => [d, heatVisits[i]])),
        kontakty: Object.fromEntries(weekNames.map((d, i) => [d, heatContacts[i]])),
      },
      topCesty: {
        keKontaktu: sortTop(pathsContact, 20),
        bezKontaktu: sortTop(pathsNoContact, 20),
      },
    },
    katalog: {
      clanky: (catalogMeta.articles || []).map((a: any) => ({ slug: a.slug, titulek: a.title, kategorie: a.cat, datum: a.date })),
      prohlidky: (catalogMeta.tours || []).map((t: any) => ({ slug: t.slug, nazev: t.title })),
      aliasy: catalogMeta.aliases,
    },
  };

  if (opts.includeContext) {
    out.abTest = abTest || { stav: abStatus };
    if (googleRecenze) out.googleRecenze = googleRecenze;
  }

  if (opts.format === 'vse' || opts.format === 'jsonl') {
    out.navstevy = activeIndexed.map((x) => {
      const row: Record<string, unknown> = {
        n: x.n,
        den: x.den,
        cas: `${two(x.v.hour)}:${two(x.v.minute)}`,
        zarizeni: x.zarizeni,
        varianta: x.v.ab || '',
        zdroj: x.zdroj,
        zdrojSkupina: x.zdrojSkupina,
        jazykUrl: x.jazykUrl,
        celkemSekund: x.durSec,
        pocetStranek: x.pages.length,
        odchodHned: x.bounce,
        sKontaktem: x.hasContact,
        sFormulare: x.hasForm,
        sKlikemKontaktu: x.hasContactClick,
        sKopii: x.hasCopy,
        prohlidky: x.tours,
        clanky: x.articles,
        udalosti: x.v.ev.map(eventRow),
      };
      if (x.botReasons.length) row.podezreniBot = x.botReasons;
      return row;
    });
  }

  return out;
}

export function renderMarkdownBrief(data: Record<string, any>): string {
  const ob = data.obdobi;
  const kd = data.kvalitaDat;
  const c = data.souhrn.celkem;
  const ff = data.souhrn.formularTrychtyr;
  const lines: string[] = [
    `# Analytický brief — zuzapragtour.de (${ob.od} až ${ob.do})`,
    '',
    `- **Schema:** v${data.schemaVersion} · vygenerováno ${data.vytvoreno}`,
    `- **Filtr botů:** ${ob.vynechanyPodezreliBoti ? 'podezřelí boti vynecháni' : 'všechna data včetně podezřelých'}`,
    `- **Kvalita dat:** ${kd.navstevyVeExportu} návštěv (před filtrem ${kd.navstevyCelkemPredFiltrem}), ${kd.podezreleNavstevy} podezřelých, ${kd.pocetChybejicichDnu} dnů bez návštěv, čas změřeno na ${kd.pokrytiCasemNaStrance.podilZmerenoPct} % stránek`,
    '',
    '## Souhrn (celé období)',
    `| Metrika | Hodnota |`,
    `|---|---|`,
    `| Návštěvy | ${c.navstevy} |`,
    `| Okamžitý odchod | ${c.okamzityOdchod} (${c.miraOkamzitehoOdchoduPct} %) |`,
    `| Návštěvy s kontaktem | ${c.sKontaktem} (${c.miraKontaktuPct} %) |`,
    `| Návštěvy s odeslaným formulářem | ${c.sFormulare} (${c.miraFormularePct} %) |`,
    `| Návštěvy s klikem na kontakt | ${c.sKlikemKontaktu} |`,
    `| Návštěvy s kopií e-mailu/tel. | ${c.sKopii} |`,
    `| Události: formulář / WhatsApp / e-mail / telefon | ${c.formular} / ${c.whatsapp} / ${c.email} / ${c.telefon} |`,
    `| Kopie: e-mail / telefon | ${c.kopieEmail} / ${c.kopieTelefon} |`,
    `| Ø stránek / medián doby | ${c.prumerStranek} / ${c.medianSekund} s |`,
    '',
    '## Zařízení',
    '| Zařízení | Návštěvy | S kontaktem | Míra | Formulář | WhatsApp | E-mail | Telefon |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...Object.entries<any>(data.souhrn.podleZarizeni).map(
      ([k, s]) => `| ${k} | ${s.navstevy} | ${s.sKontaktem} | ${s.miraKontaktuPct} % | ${s.formular} | ${s.whatsapp} | ${s.email} | ${s.telefon} |`,
    ),
    '',
    '## Skupiny zdrojů',
    '| Skupina | Návštěvy | S kontaktem | Míra | Formulář | Okamž. odchod |',
    '|---|---:|---:|---:|---:|---:|',
    ...Object.entries<any>(data.souhrn.podleSkupinyZdroje).map(
      ([k, s]) => `| ${k} | ${s.navstevy} | ${s.sKontaktem} | ${s.miraKontaktuPct} % | ${s.formular} | ${s.miraOkamzitehoOdchoduPct} % |`,
    ),
    '',
    '## Trychtýř formuláře',
    `- Otevřeno: **${ff.otevreno}** · Odesláno: **${ff.odeslano}** (${ff.miraDokonceniPct} %)`,
    `- Jiný kontakt: **${ff.jinyKontakt}** · Kopie bez odeslání: **${ff.kopieBezOdeslani}** · Odešli jinam: **${ff.odesloJinam}** · Zavřeli web: **${ff.zavreloWeb}**`,
    `- Medián času na formuláři: odesláno ${ff.medianSekundOdeslano} s vs. neodesláno ${ff.medianSekundNeodeslano} s`,
    '',
    '## Top články (podle kontaktů a zobrazení)',
    '| Článek | Zobr. | Vstupy | Dočteno | Kontakty | Míra | Klik prohl. | Klik popt. |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...(data.souhrn.podleClanku as any[]).filter((a) => a.zobrazeni > 0).slice(0, 12).map(
      (a) => `| ${a.titulek} | ${a.zobrazeni} | ${a.vstupy} | ${a.doCtenoDoKoncePct ?? '–'} % | ${a.sKontaktem} | ${a.miraKontaktuPct} % | ${a.klikProhlidka} | ${a.klikPoptavka} |`,
    ),
    '',
    '## Prohlídky',
    '| Prohlídka | Zobr. | Návštěv | Vstupy | Poptávky | S kontaktem | Míra |',
    '|---|---:|---:|---:|---:|---:|---:|',
    ...(data.souhrn.podleProhlidky as any[]).slice(0, 12).map(
      (t) => `| ${t.nazev} | ${t.zobrazeni} | ${t.unikatniNavstevy} | ${t.vstupy} | ${t.poptavkyNaProhlidku} | ${t.sKontaktem} | ${t.miraKontaktuPct} % |`,
    ),
    '',
    '## Top cesty ke kontaktu',
    ...(data.souhrn.topCesty.keKontaktu.length
      ? (data.souhrn.topCesty.keKontaktu as any[]).slice(0, 10).map((p) => `- (${p.pocet}×) ${p.cesta}`)
      : ['- Žádné cesty v tomto období.']),
    '',
    '## Upozornění pro agenta',
    ...(kd.podezreleDny.length
      ? kd.podezreleDny.map((d: any) => `- Podezřelý den **${d.den}**: ${d.duvod}`)
      : ['- Žádná automaticky detekovaná denní špička bez kontaktů.']),
    '- WhatsApp/e-mail/telefon jsou jen kliky na odkaz, ne potvrzené zprávy. Formulář = odeslaná poptávka.',
    '- Čísla jsou malá; uváděj vždy velikost vzorku.',
  ];
  return lines.join('\n');
}

export function serializeAgentExport(data: Record<string, any>, format: ExportFormat): { content: string; mime: string; ext: string } {
  if (format === 'markdown') {
    return { content: renderMarkdownBrief(data), mime: 'text/markdown;charset=utf-8', ext: 'md' };
  }
  if (format === 'jsonl') {
    const { navstevy = [], ...meta } = data;
    const lines = [JSON.stringify({ typ: 'meta', ...meta })];
    for (const v of navstevy) lines.push(JSON.stringify({ typ: 'navsteva', ...v }));
    return { content: lines.join('\n') + '\n', mime: 'application/x-ndjson;charset=utf-8', ext: 'jsonl' };
  }
  return { content: JSON.stringify(data, null, format === 'souhrn' ? 2 : 1), mime: 'application/json;charset=utf-8', ext: 'json' };
}

export async function loadAgentExportInputs(opts: Pick<AgentExportOptions, 'range' | 'includeContext'>): Promise<ExportInputs> {
  const days = opts.range === 'all'
    ? Math.ceil((Date.now() - Date.parse(`${DATA_START}T00:00:00Z`)) / 864e5) + 2
    : opts.range + 2;

  const dsPromise = Stats.ensure(days, true);
  const abPromise = opts.includeContext
    ? getAbResults()
        .then((r) => {
          if (!r || (r.firstDay === undefined && r.totals === undefined)) {
            return { status: 'chyba' as const, data: { chyba: 'Endpoint A/B testu nevrátil platná data.' } };
          }
          return { status: 'ok' as const, data: { prvniDen: r.firstDay, posledniDen: r.lastDay, celkem: r.totals, dny: r.days } };
        })
        .catch((e: Error) => ({ status: 'chyba' as const, data: { chyba: e.message } }))
    : Promise.resolve({ status: 'vynechany' as const, data: undefined });

  const revPromise = opts.includeContext
    ? getReviewInfo()
        .then((r) => {
          if (!r || !r.platforms) {
            return { status: 'chyba' as const, data: { chyba: 'Endpoint recenzí nevrátil platná data.' } };
          }
          const g = r.platforms.google;
          if (!g?.configured) return { status: 'nenastaveno' as const, data: undefined };
          if (g.error) return { status: 'chyba' as const, data: { chyba: g.error } };
          // Only aggregate rating & total count (no reviewer names or texts).
          return { status: 'ok' as const, data: { hodnoceni: g.rating, pocetRecenzi: g.total } };
        })
        .catch((e: Error) => ({ status: 'chyba' as const, data: { chyba: e.message } }))
    : Promise.resolve({ status: 'vynechany' as const, data: undefined });

  const [ds, ab, rev] = await Promise.all([dsPromise, abPromise, revPromise]);
  return {
    ds,
    abTest: ab.data,
    abStatus: ab.status,
    googleRecenze: rev.data,
    reviewsStatus: rev.status,
  };
}

export function triggerDownload(content: string, mime: string, filename: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const el = document.createElement('a');
  el.href = url;
  el.download = filename;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Backwards-compatible one-click full JSON export. */
export async function downloadAgentExport(opts: Partial<AgentExportOptions> = {}) {
  const fullOpts: AgentExportOptions = {
    range: opts.range ?? 'all',
    format: opts.format ?? 'vse',
    excludeBots: opts.excludeBots ?? false,
    includeContext: opts.includeContext ?? true,
  };
  const inputs = await loadAgentExportInputs(fullOpts);
  const data = buildAgentExport(inputs, fullOpts);
  const { content, mime, ext } = serializeAgentExport(data, fullOpts.format);
  const tag = fullOpts.range === 'all' ? 'vse' : `${fullOpts.range}d`;
  triggerDownload(content, mime, `zuzapragtour-pro-agenta-${fullOpts.format}-${tag}-${isoDay(new Date())}.${ext}`);
}
