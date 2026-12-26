// @ts-nocheck — works on the untyped visit model of statsData.ts
/**
 * "Pro agenta": one JSON file with everything the site measures, plus what the
 * numbers mean, to hand to an AI agent for analysis. Anonymous like its
 * sources: no names, e-mails or enquiry texts (the site never records them
 * here), and the random visit IDs are left out.
 */
import Stats from './statsData';
import { getAbResults } from '../../../lib/api';

/** First day of the own statistics. */
const DATA_START = '2026-10-06';
/** Homepage A/B test: the period in which A led to the form and B to WhatsApp. */
const AB_PHASE_START = '2026-10-15';

const ABOUT = {
  web: 'zuzapragtour.de, soukromé prohlídky Prahy výhradně v němčině; hosté hlavně z Německa, Rakouska a Švýcarska',
  casovePasmo: 'Dny a časy návštěv jsou v pražském čase, dny v abTest.dny v UTC.',
  pojmy: {
    navsteva: 'Jeden panel prohlížeče. Stejný člověk může mít víc návštěv.',
    formular: 'Skutečně odeslaná poptávka.',
    'whatsapp, email, telefon': 'Jen klik na odkaz. Jestli člověk opravdu napsal nebo zavolal, web neví. S odeslaným formulářem to nejde srovnávat jedna ku jedné.',
    sKontaktem: 'Návštěvy, ve kterých byl aspoň jeden odeslaný formulář nebo klik na WhatsApp, e-mail či telefon.',
    zdroj: 'Doména, ze které návštěva přišla. Prázdné = přímo nebo neznámé.',
    varianta: 'a nebo b = varianta úvodní stránky v A/B testu, prázdné = mimo test.',
    udalosti: 'stranka = zobrazení (sekund na stránce, u článků přečteno v %), klik = klik na odkaz nebo tlačítko, kopie = zkopírovaný e-mail nebo telefon, formular = odeslaná poptávka s vybranou prohlídkou.',
    abTest: 'Vlastní počítadlo testu: visitor = unikátní prohlížeč, view = zobrazení úvodní stránky, form = klik na formulář (ne odeslání), enquiry = odeslaný formulář, m = mobil do 899 px, d = počítač (obě varianty stejné, kontrola).',
  },
  pozor: [
    'Čísla jsou malá: rozdíl několika kontaktů může být náhoda.',
    'Data můžou obsahovat roboty a vlastní návštěvy. Podezřelé jsou dny s mnoha návštěvami a žádným kontaktem (31. 10. 2026).',
  ],
  zmenyNaWebu: [
    { den: DATA_START, zmena: 'Začátek vlastní statistiky.' },
    { den: AB_PHASE_START, zmena: 'A/B test na mobilu: A vede na formulář, B na WhatsApp. Starší data testu nejsou srovnatelná.' },
    { den: '2026-12-26', zmena: 'A/B test ukončen v kódu, na mobilu zůstává nová úvodní stránka. Na telefonu má nahoře jediné tlačítko na WhatsApp, v liště po posunutí telefon a formulář. Platí až od nasazení webu.' },
  ],
};

const GOAL = { enquiry: 'formular', whatsapp: 'whatsapp', email: 'email', phone: 'telefon' };
const goalOf = (e) => (e.k === 'enquiry' ? 'formular' : e.k === 'click' ? GOAL[e.c] : undefined);
const two = (n) => String(n).padStart(2, '0');
const isoDay = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

function totals(visits) {
  const out = { navstevy: visits.length, sKontaktem: 0, formular: 0, whatsapp: 0, email: 0, telefon: 0 };
  for (const v of visits) {
    const goals = v.ev.map(goalOf).filter(Boolean);
    if (goals.length) out.sKontaktem++;
    goals.forEach((g) => out[g]++);
  }
  return out;
}

function groups(visits, keyOf) {
  const by = {};
  visits.forEach((v) => (by[keyOf(v)] ??= []).push(v));
  return Object.fromEntries(Object.entries(by).sort((x, y) => y[1].length - x[1].length).map(([k, list]) => [k, totals(list)]));
}

const device = (v) => (v.dev === 'm' ? 'mobil' : 'pocitac');

function eventRow(e) {
  if (e.k === 'page') return { typ: 'stranka', po: e.at, stranka: e.p, sekund: e.t, precteno: e.depth };
  if (e.k === 'enquiry') return { typ: 'formular', po: e.at, stranka: e.p, prohlidka: e.l };
  return { typ: e.k === 'copy' ? 'kopie' : 'klik', po: e.at, stranka: e.p, druh: e.c, tlacitko: e.l, misto: e.a };
}

export function buildAgentExport(ds, abTest) {
  const visits = ds.visits
    .map((v) => ({ v, den: isoDay(ds.dates[v.day]) }))
    .filter((x) => x.den >= DATA_START)
    .sort((x, y) => x.v.start - y.v.start);
  const all = visits.map((x) => x.v);
  const phase = visits.filter((x) => x.den >= AB_PHASE_START).map((x) => x.v);
  const days = {};
  visits.forEach(({ v, den }) => (days[den] ??= []).push(v));
  const variant = (v) => `${v.ab || 'mimo test'} / ${device(v)}`;
  return {
    vytvoreno: new Date().toISOString(),
    popis: ABOUT,
    souhrn: {
      celkem: totals(all),
      podleZarizeni: groups(all, device),
      podleZdroje: groups(all, (v) => v.ref || 'přímo'),
      podleVstupniStranky: groups(all, (v) => v.ev[0].p),
      podleVarianty: groups(all, variant),
      [`podleVariantyOd_${AB_PHASE_START}`]: groups(phase, variant),
      podleDne: Object.fromEntries(Object.entries(days).map(([d, list]) => [d, totals(list)])),
    },
    abTest,
    navstevy: visits.map(({ v, den }) => ({
      den, cas: `${two(v.hour)}:${two(v.minute)}`, zarizeni: device(v), varianta: v.ab || '', zdroj: v.ref || '', udalosti: v.ev.map(eventRow),
    })),
  };
}

/** Loads the whole history (not just the chosen period) and downloads the file. */
export async function downloadAgentExport() {
  const days = Math.ceil((Date.now() - Date.parse(DATA_START + 'T00:00:00Z')) / 864e5) + 1;
  const [ds, ab] = await Promise.all([
    Stats.ensure(days, true),
    // Without the A/B counts the file is still useful; it then says why they are missing.
    getAbResults().then((r) => ({ prvniDen: r.firstDay, posledniDen: r.lastDay, celkem: r.totals, dny: r.days })).catch((e) => ({ chyba: e.message })),
  ]);
  const url = URL.createObjectURL(new Blob([JSON.stringify(buildAgentExport(ds, ab), null, 1)], { type: 'application/json' }));
  const el = document.createElement('a');
  el.href = url; el.download = `zuzapragtour-pro-agenta-${isoDay(new Date())}.json`;
  document.body.appendChild(el); el.click(); el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
