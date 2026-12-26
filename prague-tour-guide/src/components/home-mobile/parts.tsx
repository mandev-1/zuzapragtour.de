'use client';

/**
 * Shared content and small pieces of the mobile + iPhone Duo homepage
 * (below 900px). Two typefaces only: Newsreader Light for everything that
 * speaks, Hanken Grotesk for everything that informs. Body text is never
 * smaller than 16px and every tap target is at least 48px high.
 */

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { tours } from '../../data/tours';
import { BRAND } from '../../brand';
import manifest from '../../data/responsiveImages.json';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { DUO_QUERY } from '../../config/duo';
import { currentSeason, isChristmas } from '../../config/season';
import { REVIEWS } from '../Home';

export const SERIF = 'font-news font-light tracking-[-0.032em]';
export const TEXT = 'font-hanken text-[1.125rem] leading-[1.55]';

export const LANTERN = '/images/prague-castle-sunset-street-lamp-portrait-pixabay-original-name__zef51-prague-4031956_1920.jpg';
export const SQUARE = '/images/prague-old-town-square-tourist.jpg';
export const FOG = '/images/charles-bridge-morning-fog-statues-lamp-pixabay-original-name__wolfgang-1958-bridge-8325783_1920.jpg';

/** Photos for the large mobile cards; `ratio` = width / height of the original. */
const TOUR_PHOTOS: Record<string, { src: string; pos: string; ratio: number }> = {
  castle: { src: '/images/prague-castle-best.jpg', pos: '46% 50%', ratio: 1.5 },
  oldtown: { src: '/images/old-town-square-horse-carriage-dusk.jpg', pos: '40% 50%', ratio: 1.5 },
  custom: {
    src: '/images/couple-watching-vltava-prague-castle-cloudy-pixabay-original-name__tomasha73-bench-7227972_1920.jpg',
    pos: '40% 60%',
    ratio: 1.5,
  },
  hidden: { src: '/images/blog-night-prague-min.jpg', pos: '50% 58%', ratio: 0.75 },
  german: { src: '/images/prague-thousands-towers-sunset.jpg', pos: '42% 60%', ratio: 1.5 },
  havel: { src: '/images/havel-tour.jpg', pos: '62% 40%', ratio: 1.09 },
};

export function useHome() {
  const { t, language } = useLanguage();
  const de = language !== 'en';
  const tx = (key: string) => t(key as any);
  return {
    de,
    tx,
    tours: tours.map((tour) => ({
      id: tour.id,
      href: `/tours/${de ? tour.slugDe : tour.slug}`,
      title: tx(`tour.${tour.id}.shortTitle`),
      places: tx(`tour.${tour.id}.homePlaces`),
      duration: tx(tour.durationKey).replace(/(\d)-(\d)/, '$1–$2'),
      photo: TOUR_PHOTOS[tour.id],
    })),
    reviews: REVIEWS.map(({ site, href, ...r }) => ({ site, href, ...(de ? { ...r.de, quote: `„${r.de.quote}“` } : { ...r.en, quote: `“${r.en.quote}”` }) })),
    facts: de
      ? [
          { label: 'Erfahrung', value: '40 Jahre', note: 'Stadtführerin in Prag seit 1986' },
          { label: 'TripAdvisor', value: '4,9 von 5', note: 'aus 19 Bewertungen' },
          { label: 'Ganz privat', value: 'Nur Sie', note: 'und Ihre Begleitung, auf Deutsch' },
        ]
      : [
          { label: 'Experience', value: '40 years', note: 'Guiding in Prague since 1986' },
          { label: 'TripAdvisor', value: '4.9 of 5', note: 'from 19 reviews' },
          { label: 'Private', value: 'Just you', note: 'and your company, in German' },
        ],
  };
}

export type HomeTour = ReturnType<typeof useHome>['tours'][number];

/* ── Actions ──────────────────────────────────────────────────── */
const ACTION = {
  primary: 'bg-burgundy text-white hover:bg-burgundy-deep hover:text-white',
  quiet: 'bg-ivory-deep/70 text-ink hover:bg-ivory-deep hover:text-ink',
  /* on photos */
  ivory: 'bg-ivory text-ink hover:bg-white hover:text-ink',
  glass: 'bg-ivory/10 text-ivory backdrop-blur-[10px] hover:bg-ivory/20 hover:text-ivory',
} as const;

export function Action({
  href,
  tone = 'primary',
  className = '',
  children,
}: {
  href: string;
  tone?: keyof typeof ACTION;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = `inline-flex min-h-[56px] items-center justify-center whitespace-nowrap rounded-lg px-6 font-hanken text-[1.0625rem] font-semibold no-underline transition-colors duration-300 ${ACTION[tone]} ${className}`;
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    const external = href.startsWith('http');
    return (
      <a href={href} className={cls} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
        {children}
      </a>
    );
  }
  return <Link href={href} className={cls}>{children}</Link>;
}

/** The phone number, large enough to read and tap without glasses. */
export function PhoneLink({ className = '' }: { className?: string }) {
  return (
    <a href={`tel:${BRAND.phoneRaw}`} className={`inline-flex min-h-[48px] items-center no-underline ${SERIF} text-[1.75rem] ${className}`}>
      {BRAND.phone}
    </a>
  );
}

/* ── Santa hat for the corner of a button ─────────────────────── */
const hatOn = () => isChristmas(new Date()) && currentSeason() === 'winter';
const never = () => () => {};

/** Sits on the top right corner of a `relative` parent, from 1 December until Three Kings' Day (src/config/season.ts). */
export function SantaHat() {
  const show = React.useSyncExternalStore(never, hatOn, () => false);
  const id = React.useId(); // the hat is on the page twice (phone and Duo button)
  if (!show) return null;
  return (
    <svg viewBox="0 0 66 54" aria-hidden className="pointer-events-none absolute -right-[21px] -top-[29px] w-[52px] rotate-[24deg] overflow-visible drop-shadow-[0_3px_5px_rgba(0,0,0,0.35)]">
      <defs>
        <linearGradient id={`${id}felt`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#D8323F" />
          <stop offset="1" stopColor="#8E1622" />
        </linearGradient>
        <radialGradient id={`${id}fur`} cx="0.4" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DDD3C3" />
        </radialGradient>
      </defs>
      <path d="M9 40C10 24 19 7 34 5c13-1.6 22 7 25 22-4-4.5-8-6.5-12-6 3 6 4 12 4 19Z" fill={`url(#${id}felt)`} />
      <path d="M47 21c-4-5.5-9-8-15-7.500M43 38c0-6-1-10-3.5-14" fill="none" stroke="#6E0F1A" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
      <circle cx="59.5" cy="29.5" r="5.8" fill={`url(#${id}fur)`} />
      <path d="M9 49c-5 0-7-7-3-9.500C6.5 35 12 34 14.5 36.5 17 33.5 22.5 33.5 25 36c2.5-3 8-3 10.5 0 2.5-3 8-2.5 10 .5 4-2 9 .5 8.5 5 3 3.5 0 8-4.5 7.5-2.5 3-8 3-10 0-2.5 3-8 3-10.5 0-2.5 3-8 3-10 0-2.5 2.5-7.5 2.5-10 0Z" fill={`url(#${id}fur)`} />
    </svg>
  );
}

/* ── Photos ───────────────────────────────────────────────────── */
export function TourPhoto({ tour, box, sizes, className = '' }: { tour: HomeTour; box: string; sizes: string; className?: string }) {
  return (
    <span className={`block overflow-hidden bg-ivory-deep ${box}`}>
      <ResponsivePicture
        src={tour.photo.src}
        alt=""
        sizes={sizes}
        className={`h-full w-full object-cover ${className}`}
        style={{ objectPosition: tour.photo.pos }}
      />
    </span>
  );
}

type Sized = { base: string; widths: number[]; w: number; h: number };
const sized = manifest as Record<string, Sized>;

/**
 * First-screen photo: `portrait` on phones, `landscape` on the unfolded Duo.
 * Only one of them is ever downloaded, and none from 900px up, where the
 * desktop homepage shows instead.
 */
export function HeroPhoto({ alt, portrait, landscape, sizes, className = '', style }: {
  alt: string;
  portrait: string;
  landscape?: string;
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const set = (src: string, ext: string) => sized[src].widths.map((w) => `${sized[src].base}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture>
      <source media="(min-width: 900px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
      {landscape && <source media={DUO_QUERY} type="image/avif" sizes="110vw" srcSet={set(landscape, 'avif')} />}
      {landscape && <source media={DUO_QUERY} type="image/webp" sizes="110vw" srcSet={set(landscape, 'webp')} />}
      <source type="image/avif" sizes={sizes} srcSet={set(portrait, 'avif')} />
      <source type="image/webp" sizes={sizes} srcSet={set(portrait, 'webp')} />
      <img src={portrait} alt={alt} fetchPriority="high" className={className} style={style} />
    </picture>
  );
}

/* ── Wordmark across the full width ───────────────────────────── */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 584 98" role="img" aria-label="ZuzaPragTour" className={`block w-full fill-current ${className}`}>
      <text x="0" y="75" textLength="584" lengthAdjust="spacingAndGlyphs" className="font-display" style={{ fontSize: 100 }}>
        ZuzaPragTour
      </text>
    </svg>
  );
}

/* ── Footer (replaces the site footer on this page) ───────────── */
export function HomeFooter() {
  const { de, tx } = useHome();
  const link = 'flex min-h-[52px] items-center border-b border-rule font-hanken text-[1.0625rem] text-ink no-underline hover:text-ink';
  const pages = [
    { href: '/tours', label: tx('nav.tours') },
    { href: '/zuzana-manova', label: tx('nav.zuzana') },
    { href: '/blog', label: 'Journal' },
    { href: '/bewerten', label: tx('footer.review') },
  ];
  const contact = [
    { href: `tel:${BRAND.phoneRaw}`, label: BRAND.phone },
    { href: `mailto:${BRAND.email}`, label: BRAND.email },
    { href: BRAND.tripadvisor, label: 'TripAdvisor' },
    { href: BRAND.instagram, label: 'Instagram' },
  ];
  return (
    <div data-track-section="footer" className="px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-10 text-ink">
      <div className="grid gap-x-4 min-[600px]:grid-cols-2">
        <nav aria-label={de ? 'Seiten' : 'Pages'} className="border-t border-rule">
          {pages.map((p) => <Link key={p.href} href={p.href} className={link}>{p.label}</Link>)}
        </nav>
        <div className="border-rule min-[600px]:border-t">
          {contact.map((c) => (
            <a key={c.href} href={c.href} className={link} target={c.href.startsWith('http') ? '_blank' : undefined} rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}>
              {c.label}
            </a>
          ))}
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 font-hanken text-base text-ink-mute">
        <span>© {new Date().getFullYear()} Ing. Zuzana Manová</span>
        <span className="flex gap-6">
          <Link href="/privacy" className="flex min-h-[48px] items-center text-inherit no-underline hover:underline">{tx('footer.privacy')}</Link>
          <Link href="/terms" className="flex min-h-[48px] items-center text-inherit no-underline hover:underline">{tx('footer.terms')}</Link>
        </span>
      </div>
      <Wordmark className="mt-4" />
    </div>
  );
}

/** Opens a WhatsApp chat with Zuzana, the first message already written. */
export function WhatsAppButton({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  const { tx } = useHome();
  return (
    <Action href={`https://wa.me/${BRAND.phoneRaw.replace(/\D/g, '')}?text=${encodeURIComponent(tx('home.m.waMsg'))}`} tone="ivory" className={`gap-3 ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0 fill-current">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
      {tx('home.m.ctaWhatsapp')}
      {children}
    </Action>
  );
}

/* ── Enquiry bar: phone + form, after the hero, until the end ─── */
export function EnquiryBar({ until }: { until: React.RefObject<HTMLElement | null> }) {
  const { de, tx } = useHome();
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const update = () => {
      const vh = window.innerHeight;
      const end = until.current;
      setShow(window.scrollY > vh * 0.7 && (!end || end.getBoundingClientRect().top > vh - 80));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [until]);
  if (!show) return null;
  return (
    <div
      data-track-section="sticky-bar"
      className="fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 grid animate-menu-in grid-cols-2 gap-1.5 rounded-xl bg-[rgba(240,232,216,0.88)] p-1.5 shadow-[0_12px_32px_rgba(26,23,20,0.16)] backdrop-blur-[16px] duo:hidden"
    >
      <Action href={`tel:${BRAND.phoneRaw}`} tone="quiet" className="!bg-transparent !px-3">{de ? 'Anrufen' : 'Call'}</Action>
      <Action href="/book#contact-title" className="!px-3">{tx('hero.sendEnquiry')}</Action>
    </div>
  );
}
