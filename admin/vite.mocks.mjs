// Dev-only mock data for plain `npm run dev` (never bundled into dist/).
// Mimics the exact compact format returned by zuzapragtour.de/api/visits,
// /stats-catalog.json, /api/ab-results, /api/review-info and list-articles.

const TOURS = [
  { slug: 'altstadt-prager-geschichte', title: 'Altstadt & Prager Geschichte', aliases: ['old-town-tour'] },
  { slug: 'prager-burg', title: 'Prager Burg & Kleinseite', aliases: ['prague-castle-tour'] },
  { slug: 'deutsches-erbe', title: 'Deutsches Prag & Kafka', aliases: ['german-heritage-tour'] },
  { slug: 'verstecktes-prag', title: 'Verstecktes Prag abseits der Massen', aliases: ['hidden-prague'] },
  { slug: 'havel-samtene-revolution', title: 'Havel & Samtene Revolution', aliases: ['velvet-revolution'] },
  { slug: 'individuelle-tour', title: 'Individuelle Stadtführung', aliases: ['custom-tour'] },
];

const ARTICLES = [
  { slug: 'prague-visitor-pass-gruende-dagegen', title: 'Prague Visitor Pass: 5 Gründe dagegen', cat: 'Tipps', date: '2026-09-12', aliases: ['prague-visitor-pass-review'] },
  { slug: 'was-man-in-prag-nicht-tun-sollte', title: 'Was man in Prag nicht tun sollte', cat: 'Tipps', date: '2026-08-24', aliases: ['mistakes-in-prague'] },
  { slug: 'karlsbruecke-beste-zeit', title: 'Karlsbrücke: Die beste Zeit ohne Menschenmassen', cat: 'Sehenswürdigkeiten', date: '2026-09-02', aliases: ['charles-bridge-timing'] },
  { slug: 'juedisches-viertel-josefov-guide', title: 'Jüdisches Viertel Josefov kompakt erklärt', cat: 'Geschichte', date: '2026-07-19', aliases: ['josefov-guide'] },
  { slug: 'prag-an-einem-tag-route', title: 'Prag an einem Tag: Realistische Route zu Fuß', cat: 'Routen', date: '2026-08-05', aliases: ['prague-in-one-day'] },
  { slug: 'tschechische-kueche-prag-lokale', title: 'Echte tschechische Küche in Prag ohne Touristenfallen', cat: 'Essen', date: '2026-09-20', aliases: [] },
  { slug: 'prager-burg-tickets-tipps', title: 'Prager Burg: Welche Tickets sich wirklich lohnen', cat: 'Sehenswürdigkeiten', date: '2026-10-01', aliases: ['prague-castle-tickets'] },
  { slug: 'kafka-in-prag-spaziergang', title: 'Auf den Spuren von Franz Kafka in Prag', cat: 'Geschichte', date: '2026-07-04', aliases: [] },
  { slug: 'prag-im-winter-weihnachtsmarkt', title: 'Prag im Winter & Weihnachtsmärkte 2026', cat: 'Saison', date: '2026-10-18', aliases: [] },
  { slug: 'flughafen-prag-transfer-zentrum', title: 'Vom Flughafen Prag ins Zentrum: Bus, Taxi oder Metro', cat: 'Tipps', date: '2026-06-28', aliases: [] },
];

export const MOCK_CATALOG = { tours: TOURS, articles: ARTICLES };

// Deterministic PRNG so reloads show consistent realistic numbers.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashDay(day) {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) {
    h ^= day.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const REFS = [
  ['google.de', 0.34],
  ['google.at', 0.12],
  ['google.ch', 0.08],
  ['', 0.19],
  ['bing.com', 0.05],
  ['tripadvisor.de', 0.07],
  ['chatgpt.com', 0.05],
  ['perplexity.ai', 0.02],
  ['instagram.com', 0.05],
  ['facebook.com', 0.03],
];

function pickWeighted(rand, items) {
  const r = rand();
  let acc = 0;
  for (const [val, w] of items) {
    acc += w;
    if (r <= acc) return val;
  }
  return items[0][0];
}

// Per-article traffic & conversion profiles so Mapa článků shows all 4 quadrants.
const ART_WEIGHTS = [
  [0, 0.24, 0.08],   // Visitor Pass: high views, medium conv
  [1, 0.19, 0.14],   // Nicht tun: high views, high conv (star)
  [2, 0.14, 0.03],   // Karlsbrücke: high views, low conv (traffic w/o effect)
  [3, 0.09, 0.16],   // Josefov: med views, high conv (hidden gem)
  [4, 0.11, 0.11],   // Prag 1 Tag: med views, high conv
  [5, 0.07, 0.02],   // Küche: low/med views, low conv
  [6, 0.06, 0.19],   // Burg tickets: lower views, strong conv (hidden gem)
  [7, 0.04, 0.09],   // Kafka: lower views, decent conv
  [8, 0.04, 0.06],   // Winter: lower views, medium conv
  [9, 0.02, 0.00],   // Flughafen: low views, 0 conv
];

function buildDay(dayStr) {
  const rand = rng(hashDay(dayStr));
  const baseTs = Math.floor(Date.parse(`${dayStr}T00:00:00Z`) / 1000);
  const strings = [];
  const strIdx = new Map();
  const S = (v) => {
    const key = v ?? '';
    if (!strIdx.has(key)) {
      strIdx.set(key, strings.length);
      strings.push(key);
    }
    return strIdx.get(key);
  };

  // One realistic bot spike day for data-quality/bot detection demos.
  const isSpike = dayStr === '2026-10-31';
  const dow = new Date(`${dayStr}T12:00:00Z`).getUTCDay();
  const weekendBoost = dow === 0 || dow === 6 ? 1.3 : 1;
  const count = isSpike ? 29 : Math.max(2, Math.round((5 + rand() * 7) * weekendBoost));
  const visits = [];

  for (let i = 0; i < count; i++) {
    const id = `m_${dayStr.replace(/-/g, '')}_${i}`;
    if (isSpike && i < 20) {
      // Bot-like rapid crawl with 0 contacts
      const start = baseTs + Math.floor(rand() * 86000);
      const events = [
        ['p', S('/'), 0, 0, S(''), 0, 1, 0],
        ['p', S('/tours'), 0, 0, S(''), 1, 1, 0],
        ['p', S('/blog'), 0, 0, S(''), 2, 1, 0],
        ['p', S('/contact'), 0, 0, S(''), 3, 1, 0],
      ];
      visits.push([id, start, 'd', '', events]);
      continue;
    }

    const hour = Math.min(23, Math.max(6, Math.floor(8 + rand() * 14)));
    const minute = Math.floor(rand() * 60);
    const start = baseTs + hour * 3600 + minute * 60;
    const dev = rand() < 0.64 ? 'm' : 'd';
    const ab = dayStr >= '2026-10-15' && dayStr < '2026-12-26' ? (rand() < 0.5 ? 'a' : 'b') : '';
    const ref = pickWeighted(rand, REFS);
    const events = [];

    const entryRoll = rand();
    let artConvChance = 0.06;
    if (entryRoll < 0.56) {
      // Enter via article
      const aPick = pickWeighted(rand, ART_WEIGHTS.map(([idx, w]) => [idx, w]));
      const art = ARTICLES[aPick];
      artConvChance = ART_WEIGHTS[aPick][2];
      const useAlias = art.aliases.length > 0 && rand() < 0.12;
      const artPath = `/blog/${useAlias ? art.aliases[0] : art.slug}`;
      const depth = [25, 50, 75, 100][Math.min(3, Math.floor(rand() * 4.2))];
      const readSec = Math.round(35 + rand() * 240);
      events.push(['p', S(artPath), 0, 0, S(ref), 0, readSec, depth]);

      if (rand() < 0.34) {
        const tour = TOURS[Math.floor(rand() * TOURS.length)];
        events.push(['c', S(artPath), S('tour'), S(tour.slug), S('article-cta'), readSec - 8, 0, 0]);
        const tSec = Math.round(25 + rand() * 120);
        events.push(['p', S(`/tours/${tour.slug}`), 0, 0, S(''), readSec, tSec, 0]);

        if (rand() < artConvChance + 0.18) {
          if (dev === 'm' && rand() < 0.55) {
            events.push(['c', S(`/tours/${tour.slug}`), S('whatsapp'), S('WhatsApp'), S('sticky-bar'), readSec + tSec - 5, 0, 0]);
          } else if (rand() < 0.5) {
            events.push(['c', S(`/tours/${tour.slug}`), S('form'), S('Jetzt anfragen'), S('booking-card'), readSec + tSec - 4, 0, 0]);
            const fSec = Math.round(45 + rand() * 140);
            events.push(['p', S('/book'), 0, 0, S(''), readSec + tSec, fSec, 0]);
            if (rand() < 0.45) {
              events.push(['e', S('/book'), S('enquiry'), S(tour.title), S('booking'), readSec + tSec + fSec - 5, 0, 0]);
            } else if (rand() < 0.35) {
              events.push(['y', S('/book'), S('email'), S('kopie'), S('contact-direct'), readSec + tSec + 20, 0, 0]);
            }
          } else {
            events.push(['c', S(`/tours/${tour.slug}`), S(rand() < 0.6 ? 'phone' : 'email'), S('Direktkontakt'), S('booking-card'), readSec + tSec - 3, 0, 0]);
          }
        }
      } else if (rand() < artConvChance) {
        const ch = dev === 'm' ? 'whatsapp' : 'form';
        events.push(['c', S(artPath), S(ch), S(ch === 'whatsapp' ? 'WhatsApp' : 'Anfrage'), S('article-cta'), readSec - 4, 0, 0]);
        if (ch === 'form') {
          events.push(['p', S('/book'), 0, 0, S(''), readSec, 75, 0]);
          if (rand() < 0.5) events.push(['e', S('/book'), S('enquiry'), S('Ich bin noch unentschlossen'), S('booking'), readSec + 70, 0, 0]);
        }
      }
    } else if (entryRoll < 0.82) {
      // Enter via homepage
      const homeSec = Math.round(20 + rand() * 90);
      events.push(['p', S('/'), 0, 0, S(ref), 0, homeSec, 0]);
      if (rand() < 0.48) {
        const tour = TOURS[Math.floor(rand() * TOURS.length)];
        events.push(['c', S('/'), S('tour'), S(tour.slug), S('tours'), homeSec - 5, 0, 0]);
        events.push(['p', S(`/tours/${tour.slug}`), 0, 0, S(''), homeSec, Math.round(30 + rand() * 90), 0]);
      } else if (rand() < 0.25) {
        const ch = dev === 'm' && ab === 'b' ? 'whatsapp' : 'email';
        events.push(['c', S('/'), S(ch), S(ch === 'whatsapp' ? 'WhatsApp' : 'E-Mail'), S('hero'), homeSec - 3, 0, 0]);
      }
    } else {
      // Enter via tour page
      const tour = TOURS[Math.floor(rand() * TOURS.length)];
      const tSec = Math.round(30 + rand() * 110);
      events.push(['p', S(`/tours/${tour.slug}`), 0, 0, S(ref), 0, tSec, 0]);
      if (rand() < 0.24) {
        if (rand() < 0.55) {
          events.push(['c', S(`/tours/${tour.slug}`), S('whatsapp'), S('WhatsApp'), S('sticky-bar'), tSec - 4, 0, 0]);
        } else {
          events.push(['p', S('/contact'), 0, 0, S(''), tSec, 65, 0]);
          if (rand() < 0.5) events.push(['e', S('/contact'), S('enquiry'), S(tour.title), S('contact'), tSec + 60, 0, 0]);
          else events.push(['y', S('/contact'), S('phone'), S('kopie'), S('contact-direct'), tSec + 25, 0, 0]);
        }
      }
    }

    visits.push([id, start, dev, ab, events]);
  }

  return { day: dayStr, strings, visits };
}

export function mockVisitsRange(from, to) {
  const days = [];
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  const floor = Date.parse('2026-10-06T00:00:00Z');
  for (let t = Math.max(start, floor); t <= end; t += 864e5) {
    days.push(buildDay(new Date(t).toISOString().slice(0, 10)));
  }
  return { days };
}

export const MOCK_AB_RESULTS = {
  generatedAt: new Date().toISOString(),
  firstDay: '2026-10-15',
  lastDay: '2026-12-25',
  events: 1840,
  totals: {
    a: { m: { visitor: 312, view: 389, form: 41, whatsapp: 18, enquiry: 11 }, d: { visitor: 194, view: 228, form: 32, enquiry: 14 } },
    b: { m: { visitor: 326, view: 404, whatsapp: 62, form: 19, enquiry: 7 }, d: { visitor: 188, view: 215, form: 29, enquiry: 12 } },
  },
  days: {},
};

export const MOCK_TOURS = [
  {
    id: 'altstadt',
    slug: 'old-town-tour',
    slugDe: 'altstadt-prager-geschichte',
    image: '/images/charles-bridge-hero.jpg',
    durationMinutes: 180,
    title: { de: 'Altstadt & Prager Geschichte', en: 'Old Town & Prague History' },
    description: {
      de: 'Ein entspannter Spaziergang durch die historische Altstadt, über die Karlsbrücke und vorbei an versteckten Höfen — privat, auf Deutsch und in Ihrem Tempo.',
      en: 'A relaxed walk through the historic Old Town, across Charles Bridge and through hidden courtyards — private and at your own pace.',
    },
    duration: { de: '3 Std.', en: '3 hrs' },
  },
  {
    id: 'burg',
    slug: 'prague-castle-tour',
    slugDe: 'prager-burg',
    image: '/images/prague-castle.jpg',
    durationMinutes: 210,
    title: { de: 'Prager Burg & Kleinseite', en: 'Prague Castle & Lesser Town' },
    description: {
      de: 'Vom Hradschin über die Burghöfe und den Veitsdom hinunter in die ruhigen Gassen der Kleinseite — ohne Warteschlangen-Stress und voller Geschichten.',
      en: 'From Hradčany across the castle courtyards and St. Vitus Cathedral down into the quiet lanes of Lesser Town.',
    },
    duration: { de: '3,5 Std.', en: '3.5 hrs' },
  },
  {
    id: 'erbe',
    slug: 'german-heritage-tour',
    slugDe: 'deutsches-erbe',
    image: '/images/kafka.jpg',
    durationMinutes: 180,
    title: { de: 'Deutsches Prag & Kafka', en: 'German Prague & Kafka' },
    description: {
      de: 'Auf den Spuren von Franz Kafka, Rainer Maria Rilke und den Prager Kaffeehäusern — literarische und historische Einblicke ins deutschsprachige Prag.',
      en: 'In the footsteps of Franz Kafka, Rainer Maria Rilke and Prague’s historic coffeehouses.',
    },
    duration: { de: '3 Std.', en: '3 hrs' },
  },
  {
    id: 'versteckt',
    slug: 'hidden-prague',
    slugDe: 'verstecktes-prag',
    image: '/images/hidden-gems.jpg',
    durationMinutes: 180,
    title: { de: 'Verstecktes Prag abseits der Massen', en: 'Hidden Prague Off the Beaten Path' },
    description: {
      de: 'Ruhige Klostergärten, alte Handwerkergassen, kleine Cafés und Aussichtspunkte, die man allein leicht übersieht.',
      en: 'Quiet monastery gardens, old artisan lanes, small cafés and viewpoints easy to miss on your own.',
    },
    duration: { de: '3 Std.', en: '3 hrs' },
  },
  {
    id: 'havel',
    slug: 'velvet-revolution',
    slugDe: 'havel-samtene-revolution',
    image: '/images/vltava-bridges-hero.jpg',
    durationMinutes: 150,
    title: { de: 'Havel & Samtene Revolution', en: 'Havel & the Velvet Revolution' },
    description: {
      de: 'Zeitgeschichte hautnah: vom Wenzelsplatz bis zur Národní třída — wie Prag 1989 friedlich die Freiheit zurückgewann.',
      en: 'Modern history up close: from Wenceslas Square to Národní třída — how Prague peacefully regained freedom in 1989.',
    },
    duration: { de: '2,5 Std.', en: '2.5 hrs' },
  },
  {
    id: 'individuell',
    slug: 'custom-tour',
    slugDe: 'individuelle-tour',
    image: '/images/autumn-prague.jpg',
    durationMinutes: 240,
    title: { de: 'Individuelle Stadtführung', en: 'Custom Private Tour' },
    description: {
      de: 'Maßgeschneiderte Route ganz nach Ihren Interessen — Architektur, jüdisches Viertel, Kulinarik, Fotospots oder ein entspannter Familientag.',
      en: 'A tailor-made route based on your interests — architecture, Jewish Quarter, food, photo spots or a relaxed family day.',
    },
    duration: { de: '4 Std. (flexibel)', en: '4 hrs (flexible)' },
  },
];

export const MOCK_BOOKINGS = (() => {
  const d = (offset) => {
    const x = new Date();
    x.setDate(x.getDate() + offset);
    const two = (n) => String(n).padStart(2, '0');
    return `${x.getFullYear()}-${two(x.getMonth() + 1)}-${two(x.getDate())}`;
  };
  return [
    {
      id: 'bk-1',
      guestName: 'Sabine & Thomas Weber',
      email: 's.weber@beispiel.de',
      phone: '+49 171 5550192',
      tourTitle: 'Prager Burg & Kleinseite',
      tourSlug: 'prager-burg',
      date: d(-2),
      time: '10:00',
      people: 2,
      lang: 'de',
      source: 'whatsapp',
      status: 'probehlo',
      notes: 'Přeposlala máma z WhatsAppu · moc se jim líbila vyhlídka ze zahrady.',
      createdAt: d(-10),
    },
    {
      id: 'bk-2',
      guestName: 'Familie Hoffmann',
      email: 'hoffmann.m@beispiel.at',
      phone: '+43 664 5550134',
      tourTitle: 'Altstadt & Prager Geschichte',
      tourSlug: 'altstadt-prager-geschichte',
      date: d(-4),
      time: '09:30',
      people: 4,
      lang: 'de',
      source: 'formular',
      status: 'probehlo',
      notes: 'Z formuláře /book · 2 dospělí + 2 děti (11 a 14 let).',
      createdAt: d(-14),
    },
    {
      id: 'bk-3',
      guestName: 'Dr. Katrin Müller',
      email: 'k.mueller@beispiel.ch',
      phone: '+41 79 5550148',
      tourTitle: 'Deutsches Prag & Kafka',
      tourSlug: 'deutsches-erbe',
      date: d(1),
      time: '14:00',
      people: 2,
      lang: 'de',
      source: 'formular',
      status: 'potvrzeno',
      notes: 'Sraz u Prašné brány, platba v hotovosti.',
      createdAt: d(-5),
    },
    {
      id: 'bk-4',
      guestName: 'Michael & Petra Braun',
      email: '',
      phone: '+49 160 5550177',
      tourTitle: 'Verstecktes Prag abseits der Massen',
      tourSlug: 'verstecktes-prag',
      date: d(3),
      time: '10:30',
      people: 2,
      lang: 'de',
      source: 'whatsapp',
      status: 'potvrzeno',
      notes: 'Chtějí klidnou trasu a tip na tradiční hospodu.',
      createdAt: d(-3),
    },
    {
      id: 'bk-5',
      guestName: 'Jan & Anna Schneider',
      email: 'schneider@beispiel.de',
      phone: '+49 151 5550111',
      tourTitle: 'Individuelle Stadtführung',
      tourSlug: 'individuelle-tour',
      date: d(6),
      time: '09:00',
      people: 5,
      lang: 'de',
      source: 'email',
      status: 'poptano',
      notes: 'Poptávka na 4 hodiny, čeká na potvrzení přesného času.',
      createdAt: d(-1),
    },
    {
      id: 'bk-6',
      guestName: 'Claire & Marc Dubois',
      email: 'claire.d@example.com',
      phone: '',
      tourTitle: 'Havel & Samtene Revolution',
      tourSlug: 'havel-samtene-revolution',
      date: d(9),
      time: '13:30',
      people: 2,
      lang: 'en',
      source: 'formular',
      status: 'poptano',
      notes: 'Zájem o moderní historii 1989 v angličtině.',
      createdAt: d(0),
    },
    {
      id: 'bk-7',
      guestName: 'Wolfgang Richter',
      email: 'w.richter@beispiel.de',
      phone: '+49 170 5550188',
      tourTitle: 'Altstadt & Prager Geschichte',
      tourSlug: 'altstadt-prager-geschichte',
      date: d(-9),
      time: '10:00',
      people: 3,
      lang: 'de',
      source: 'telefon',
      status: 'recenze_vyzadana',
      notes: 'Spokojení, slíbili recenzi na Googlu.',
      createdAt: d(-22),
      reviewRequestedAt: d(-8),
    },
  ];
})();

export const MOCK_REVIEW_INFO = {
  platforms: {
    google: {
      profileUrl: 'https://g.page/r/zuzapragtour',
      configured: true,
      rating: 4.9,
      total: 127,
      reviews: [],
    },
    tripadvisor: { listingUrl: 'https://www.tripadvisor.de', writeUrl: 'https://www.tripadvisor.de', locationId: '' },
    tourhq: { url: 'https://www.tourhq.com' },
  },
  asks: [],
};

// Form submissions as returned by netlify/functions/enquiries.mjs.
export const MOCK_ENQUIRIES = [
  { id: 'demo-1', at: new Date(Date.now() - 5 * 3600e3).toISOString(), form: 'booking', name: 'Renate Vogel', email: 'r.vogel@beispiel.de', phone: '+49 151 5550121', tour: 'Prager Burg & Kleinseite', date: '14.04.2027', message: 'Guten Tag Frau Manová, wir sind vier Personen und möchten gern die Burg mit Ihnen besuchen. Mein Mann geht etwas langsamer. Ist das möglich?' },
  { id: 'demo-2', at: new Date(Date.now() - 50 * 3600e3).toISOString(), form: 'contact', name: 'Georg Steiner', email: 'g.steiner@beispiel.at', phone: '', tour: '', date: '', message: 'Bieten Sie auch Führungen durch das jüdische Viertel am Sonntag an?' },
];
