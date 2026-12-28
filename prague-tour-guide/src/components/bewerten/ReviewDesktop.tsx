'use client';

import { LegalLinks } from '../LegalLinks';
import React from 'react';
import Link from 'next/link';
import { Covered_By_Your_Grace } from 'next/font/google';
import { BRAND } from '../../brand';
import { isPragueNight } from '../../config/daylight';
import { ALL_REVIEWS } from '../../data/reviews';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Stars } from '../site/SiteUI';
import { GoogleMark } from './ReviewLetter';
import '../../styles/bewerten-desktop.css';

const feltPen = Covered_By_Your_Grace({ weight: '400', subsets: ['latin'], display: 'swap', preload: false });

/** Our own hand-drawn heart, open at the tip like a quick pen stroke.
 *  Václav Havel's signature with a heart is a trademark: never copy it. */
const HEART = 'M101 173 C 70 141, 18 108, 16 62 C 14 28, 44 12, 66 20 C 86 27, 96 46, 101 62 C 106 40, 122 18, 148 16 C 176 14, 190 40, 184 70 C 176 112, 128 146, 94 180';
const DARK = '(prefers-color-scheme: dark)';

/** Sets the look on the parent before the first paint, so the day never flashes at night. */
const INIT = `(function(s){try{s.parentElement.setAttribute('data-night',String(matchMedia('${DARK}').matches||(${isPragueNight.toString()})(Date.now())))}catch(e){}})(document.currentScript)`;

function useNight(): boolean {
  const [night, setNight] = React.useState(false);
  React.useEffect(() => {
    const dark = window.matchMedia(DARK);
    const update = () => setNight(dark.matches || isPragueNight(Date.now()));
    update();
    dark.addEventListener('change', update);
    const timer = window.setInterval(update, 60_000);
    return () => {
      dark.removeEventListener('change', update);
      window.clearInterval(timer);
    };
  }, []);
  return night;
}

type Props = {
  chips: { key: string; label: string }[];
  selected: string[];
  onToggle: (key: string) => void;
  suggestion: string;
  onCopy: () => void;
  copyLabel: string;
  helperOpen: boolean;
  onToggleHelper: () => void;
};

const ring = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-current';
const link = `text-current underline underline-offset-4 hover:text-current ${ring}`;

/** Real guest review bubbles gently floating over the visual area on desktop. */
function ReviewBubbles() {
  return (
    <aside aria-label="Stimmen früherer Gäste" className="bw-bubbles pointer-events-none absolute inset-0 hidden overflow-hidden xl:block">
      {ALL_REVIEWS.map((review, i) => (
        <figure key={review.de.who + review.site} className={`bw-bubble bw-bubble--${i} pointer-events-auto m-0`}>
          <Stars size={13} className="bw-bubble-stars !gap-0.5 !text-[color:var(--bw-star)]" />
          <blockquote className="bw-bubble-quote m-0 mt-2 text-[0.9375rem] leading-[1.45] [text-wrap:pretty]">
            „{review.de.quote}“
          </blockquote>
          <figcaption className="bw-bubble-meta mt-2.5 flex items-center justify-between gap-3 text-[0.8125rem] opacity-75">
            <span className="font-semibold">{review.de.who}</span>
            <a
              href={review.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-current no-underline hover:underline ${ring}`}
            >
              {review.de.src}
            </a>
          </figcaption>
        </figure>
      ))}
    </aside>
  );
}

/** /bewerten from 768px up (except the Duo): the same words and layout by day and by night. */
export function ReviewDesktop({ chips, selected, onToggle, suggestion, onCopy, copyLabel, helperOpen, onToggleHelper }: Props) {
  const night = useNight();
  return (
    <div data-night={night} suppressHydrationWarning className="bw relative flex min-h-screen flex-col overflow-hidden px-[clamp(32px,6vw,96px)] py-6">
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: INIT }} />

      {/* Night: the Castle across the river and the neon heart in the sky */}
      <div aria-hidden="true" className="bw-night bw-night-sky absolute inset-0">
        <div className="bw-night-photo absolute bottom-0 left-[22%] top-[24%] w-[96%] overflow-hidden">
          <div className="bw-night-photo-x h-full w-full">
            <ResponsivePicture src="/images/guest-night.jpeg" alt="" sizes="100vw" className="h-full w-full object-cover" style={{ objectPosition: '0% 22%', filter: 'brightness(0.86) saturate(1.06)' }} />
          </div>
        </div>
        <div className="bw-night-fade-v absolute inset-0" />
        <div className="bw-night-fade-h absolute inset-0" />
        <div className="bw-stars absolute inset-x-0 top-0 h-[56%]" />
        <div className="bw-neon-glow absolute inset-0" />
        <svg viewBox="0 0 200 190" className="bw-neon absolute right-[clamp(56px,13vw,280px)] top-[8%] h-auto w-[min(31vw,50vh)] overflow-visible" fill="none" strokeLinecap="round">
          <path d={HEART} stroke="#FF2B2B" strokeWidth="16" opacity="0.5" style={{ filter: 'blur(14px)' }} />
          <path d={HEART} stroke="#FF3B36" strokeWidth="6" style={{ filter: 'drop-shadow(0 0 5px #FF2B2B)' }} />
          <path d={HEART} stroke="#FFD9D2" strokeWidth="1.8" />
        </svg>
      </div>

      {/* Floating guest review bubbles over the heart / Castle area */}
      <ReviewBubbles />

      <Link href="/" className={`bw-logo relative inline-flex min-h-[44px] items-center self-start text-[1.25rem] font-semibold text-current no-underline hover:text-current ${ring}`}>ZuzaPragTour</Link>

      <div className="relative grid flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-[clamp(24px,4vw,72px)] py-4">
        <div className="bw-copy max-w-[500px]">
          <h1 className={`bw-h1 ${feltPen.className}`}>Wie war Ihre<br />Tour <em>mit mir?</em></h1>
          <p className="bw-lead mb-0 mt-6 text-[1.25rem] leading-[1.5] [text-wrap:pretty]">
            Vielen Dank, dass Sie Prag mit mir entdeckt haben! Ihre ehrliche Bewertung bedeutet mir persönlich sehr viel und hilft anderen Gästen, mich zu finden.
          </p>
          <div className="bw-author mt-4 flex items-center gap-4 text-[1.1875rem] font-semibold">
            {/* By day Zuzana is in the heart, at night here. */}
            <span className="bw-night bw-avatar relative h-20 w-20 shrink-0 overflow-hidden rounded-full">
              <img src="/images/sized/guest-tourguide-640.webp" alt="" loading="lazy" className="absolute left-[-155%] top-[-22%] h-auto w-[360%] max-w-none" />
            </span>
            Ihre Zuzana Manová
          </div>

          <Stars size={32} className="bw-stars-main mt-5 !gap-1.5 !text-[color:var(--bw-star)]" />
          <a
            href={BRAND.googleReview}
            target="_blank"
            rel="noopener"
            className={`bw-google mt-2 flex min-h-[76px] w-full items-center justify-center gap-4 whitespace-nowrap rounded-full px-6 text-[clamp(1.25rem,2.4vw,1.5rem)] font-semibold no-underline transition-[transform,background-color] duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${ring}`}
          >
            <span className="bw-google-badge flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white"><GoogleMark /></span>
            Bei Google bewerten
          </a>
          <p className="bw-cta-note mb-0 mt-3 text-center text-[1.0625rem]"><strong className="font-semibold">Ein Satz genügt.</strong> Dauert etwa 1 Minute.</p>
          <p className="bw-cta-alt m-0 text-center text-[1.0625rem]">
            <a href={BRAND.tripadvisorWriteReview} target="_blank" rel="noopener" className={`inline-flex min-h-[44px] items-center ${link}`}>Oder bei Tripadvisor bewerten</a>
          </p>

          <div className="bw-helper mt-3 border-0 border-t border-solid border-[color:var(--bw-line)] pt-2 text-base leading-[1.5]">
            <button type="button" aria-expanded={helperOpen} aria-controls="bewerten-helper-d" onClick={onToggleHelper} className={`bw-helper-toggle flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[1.0625rem] font-semibold text-current ${ring}`}>
              Brauchen Sie Inspiration? <span aria-hidden="true" className="bw-helper-plus text-[1.5rem] font-normal">{helperOpen ? '−' : '+'}</span>
            </button>
            {helperOpen && (
              <div id="bewerten-helper-d" className="pb-4">
                <div className="flex flex-wrap gap-2">
                  {chips.map((c) => {
                    const on = selected.includes(c.key);
                    return (
                      <button key={c.key} type="button" aria-pressed={on} onClick={() => onToggle(c.key)}
                        className={`min-h-[44px] cursor-pointer rounded-full border border-solid px-4 text-base transition-colors duration-200 ${ring} ${on ? 'border-transparent bg-[color:var(--bw-ink)] text-[color:var(--bw-bg)]' : 'border-current text-current'}`}>
                        {c.label}
                      </button>
                    );
                  })}
                </div>
                <p aria-live="polite" className="mb-2 mt-4 text-[1.0625rem]">„{suggestion}“</p>
                <button type="button" onClick={onCopy} className={`min-h-[44px] cursor-pointer font-semibold ${link}`}>{copyLabel}</button>
              </div>
            )}
            <p className="m-0">
              War etwas nicht so, wie Sie es sich gewünscht haben? Schreiben Sie mir persönlich per{' '}
              <a href={`https://wa.me/${BRAND.phoneRaw.replace(/\D/g, '')}`} target="_blank" rel="noopener" className={link}>WhatsApp</a> oder{' '}
              <a href={`mailto:${BRAND.email}`} className={link}>E-Mail</a>.
            </p>
          </div>
        </div>

        {/* Day: Zuzana in the heart */}
        <svg viewBox="-8 -4 216 200" role="img" aria-label="Zuzana Manová, Ihre Stadtführerin in Prag" className="bw-day h-auto max-h-[78vh] w-full overflow-visible">
          <defs><clipPath id="bw-heart"><path d={HEART} /></clipPath></defs>
          <image href="/images/sized/guest-tourguide-1280.webp" x="-101" y="13" width="400" height="300" clipPath="url(#bw-heart)" />
          <path d={HEART} fill="none" stroke="#D42A1E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <footer className="bw-footer relative flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] opacity-80">
        <a href={`tel:${BRAND.phoneRaw}`} className="text-current no-underline hover:text-current hover:underline">{BRAND.phone}</a>
        <a href={`mailto:${BRAND.email}`} className="text-current no-underline hover:text-current hover:underline">{BRAND.email}</a>
        <LegalLinks />
      </footer>
    </div>
  );
}
