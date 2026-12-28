'use client';

import React from 'react';
import Link from 'next/link';
import { AVATAR_SRC } from '../site/Portrait';

const NIGHT = '#0F1522';
const WINTER_PHOTO = '/images/prague-weihnachtsmarkt-januar-ai.jpg';

const PILLS = {
  de: [
    { key: 'day', label: 'Ganzer Tag (6 Std.)' },
    { key: 'stay', label: '2–3 Tage Aufenthalt' },
    { key: 'team', label: 'Firma & Team' },
  ],
  en: [
    { key: 'day', label: 'Full day (6 hrs)' },
    { key: 'stay', label: '2–3 day stay' },
    { key: 'team', label: 'Company & team' },
  ],
} as const;

const TRUST = {
  de: [
    { lead: 'Bis 45 Pers.', rest: 'auf Deutsch' },
    { lead: 'Antwort in 24 Std.', rest: 'mit Tagesvorschlag' },
    { lead: 'Est. 1986', rest: 'direkt ohne Portal-Gebühr' },
  ],
  en: [
    { lead: 'Up to 45 guests', rest: 'in German' },
    { lead: 'Reply in 24 hrs', rest: 'with a day proposal' },
    { lead: 'Est. 1986', rest: 'direct, no platform fee' },
  ],
} as const;

/**
 * Winter organizer-positioning hero variant (A/B test variant `b` in src/config/abHero.ts).
 * Matches the Old Town Square Christmas market dusk composition on Duo landscape and
 * adapts cleanly down to portrait phones.
 */
export function WinterHero({
  de,
  className = '',
  ...rest
}: {
  de: boolean;
  className?: string;
} & React.HTMLAttributes<HTMLElement>) {
  const [selected, setSelected] = React.useState<'day' | 'stay' | 'team'>('day');
  const pills = de ? PILLS.de : PILLS.en;
  const trust = de ? TRUST.de : TRUST.en;

  return (
    <section
      data-track-section="hero"
      className={`winter-hero relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-20 text-ivory ${className}`}
      style={{ background: NIGHT }}
      {...rest}
    >
      <img
        src={WINTER_PHOTO}
        alt={de ? 'Altstädter Ring in Prag mit Weihnachtsbaum und Teynkirche in der Dämmerung' : 'Old Town Square in Prague with Christmas tree and Týn Church at dusk'}
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[60%_45%]"
      />
      {/* Top twilight tint + warm dark ground fade so every ivory/gold line stays crisp */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(11,17,30,0.72) 0%, rgba(11,17,30,0.16) 34%, rgba(12,13,18,0.5) 62%, rgba(10,9,10,0.92) 100%), radial-gradient(ellipse 64% 58% at 78% 76%, rgba(8,8,10,0.66) 0%, rgba(8,8,10,0.28) 56%, transparent 86%), linear-gradient(to right, rgba(10,12,18,0.72) 0%, rgba(10,12,18,0.18) 52%, rgba(10,12,18,0.44) 100%)',
        }}
      />

      <div className="relative z-[1] w-full px-5 pb-4 min-[600px]:px-7 min-[600px]:pb-5 duo:px-9 duo:pb-6">
        <div className="grid gap-4 min-[600px]:gap-6 duo:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] duo:items-end duo:gap-8">
          {/* Left: gold eyebrow + Display/Italic headline */}
          <div>
            <p className="m-0 mb-2 flex items-center gap-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-gold-lamp min-[600px]:mb-3 min-[600px]:gap-3 min-[600px]:text-[11px] min-[600px]:tracking-[0.22em] duo:mb-3.5">
              <span aria-hidden className="h-px w-5 bg-gold-lamp/85 min-[600px]:w-6" />
              {de ? 'Für Gruppen, Paare & Firmen' : 'For groups, couples & teams'}
            </p>
            <h1 className="m-0 font-display text-[clamp(2.4rem,10.5vw,4.4rem)] font-normal leading-[0.97] tracking-[-0.02em] text-ivory drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] duo:text-[clamp(3.35rem,7.2vw,4.35rem)]">
              {de ? (
                <>
                  Ihr ganzer
                  <br />
                  Prag-Tag <em className="font-italic italic text-gold-lamp">aus</em>
                  <br />
                  <em className="font-italic italic text-gold-lamp">einer Hand.</em>
                </>
              ) : (
                <>
                  Your entire
                  <br />
                  Prague day <em className="font-italic italic text-gold-lamp">from</em>
                  <br />
                  <em className="font-italic italic text-gold-lamp">one hand.</em>
                </>
              )}
            </h1>
          </div>

          {/* Right: open frameless layout matching the mockup with lifted contrast for 50+ */}
          <div className="min-w-0">
            <p className="m-0 max-w-[29rem] font-hanken text-[0.95rem] leading-[1.48] text-ivory drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)] min-[600px]:text-[1.03rem] min-[600px]:leading-[1.52] duo:text-[1rem] duo:leading-[1.48]">
              {de
                ? 'Führung, stille Kaffeehaus-Pause, Restaurant-Tisch und auf Wunsch der komplette Aufenthalt — persönlich organisiert auf Deutsch.'
                : 'Guided walk, quiet café pause, restaurant table and on request your entire stay — personally organised in German.'}
            </p>

            <div className="mt-3.5 flex max-w-[24rem] flex-wrap gap-2" role="group" aria-label={de ? 'Programm wählen' : 'Choose programme'}>
              {pills.map((pill) => {
                const active = selected === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(pill.key)}
                    className={`min-h-[36px] cursor-pointer rounded-[2px] border px-3 py-1 font-hanken text-[0.8125rem] font-medium backdrop-blur-[4px] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-lamp ${
                      active
                        ? 'border-gold-lamp bg-[rgba(34,24,14,0.82)] text-gold-lamp'
                        : 'border-ivory/50 bg-[rgba(12,11,12,0.68)] text-ivory hover:border-ivory/80 hover:bg-[rgba(24,20,20,0.8)]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-nowrap items-center gap-2.5">
              <Link
                href="/book#contact-title"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[2px] bg-ivory px-4 font-hanken text-[0.9rem] font-semibold text-[#181412] no-underline shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] transition-colors duration-200 hover:bg-white hover:text-[#181412] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-lamp min-[600px]:flex-none min-[600px]:px-5 min-[600px]:text-[0.9375rem] duo:px-6"
              >
                {de ? 'Ganztages-Programm planen' : 'Plan full-day programme'}
                <span aria-hidden>→</span>
              </Link>
              <a
                href="#touren"
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-[2px] border border-ivory/55 bg-[rgba(12,11,12,0.64)] px-4 font-hanken text-[0.9rem] font-medium text-ivory no-underline backdrop-blur-[6px] transition-colors duration-200 hover:border-ivory hover:bg-[rgba(255,255,255,0.16)] hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-lamp min-[600px]:px-5 min-[600px]:text-[0.9375rem]"
              >
                {de ? 'Ablauf' : 'Itinerary'}
              </a>
            </div>

            <p className="m-0 mt-2.5 flex items-center gap-2 font-hanken text-[0.8125rem] leading-[1.3] text-ivory/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)]">
              <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-ivory/50">
                <img
                  src={AVATAR_SRC}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  className="h-full w-full origin-[50%_52%] scale-[1.8] object-cover"
                />
              </span>
              <span>
                {de
                  ? 'Unverbindlich · direkt bei Ing. Zuzana Manová'
                  : 'Non-binding · directly with Ing. Zuzana Manová'}
              </span>
            </p>
          </div>
        </div>

        {/* Bottom trust strip */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-ivory/25 pt-3 font-hanken text-[0.8rem] text-ivory/95 min-[600px]:mt-5 min-[600px]:gap-x-6 min-[600px]:pt-3.5 duo:flex-nowrap duo:gap-x-6">
          {trust.map((item) => (
            <span key={item.lead} className="whitespace-nowrap">
              <strong className="font-semibold text-gold-lamp">{item.lead}</strong>
              <span className="mx-1.5 opacity-75">·</span>
              <span>{item.rest}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
