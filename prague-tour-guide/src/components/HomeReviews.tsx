'use client';

/**
 * HomeReviews — quiet-luxury guest reviews band with a subtle Lenis scroll
 * checkpoint. The heading + three hairline quotes pause softly in the center
 * of the viewport while a whisper of afternoon light drifts across them, a
 * hairline brass rule traces the top edge, and the stars catch a gentle glint.
 * TripAdvisor / TourHQ cards rise smoothly right underneath as the
 * checkpoint releases.
 */

import React from 'react';
import Link from 'next/link';
import { Kicker, SHELL } from './site/SiteUI';
import '../styles/home-reviews.css';

export interface HomeReviewItem {
  quote: string;
  who: string;
  src: string;
  href: string;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Soft bell curve peaking at 1 when x === center, falling gently to 0 beyond ±half. */
const bell = (x: number, center: number, half: number) => {
  const d = Math.abs(x - center) / half;
  return d >= 1 ? 0 : Math.pow(Math.cos((d * Math.PI) / 2), 1.6);
};

export default function HomeReviews({
  de,
  reviews,
  children,
}: {
  de: boolean;
  reviews: HomeReviewItem[];
  children: React.ReactNode;
}) {
  const checkpointRef = React.useRef<HTMLDivElement>(null);
  const pinRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const boxEl = checkpointRef.current;
    const pinEl = pinRef.current;
    if (!boxEl || !pinEl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const written: Record<string, string> = {};
    const write = (name: string, value: number) => {
      const text = value.toFixed(4);
      if (written[name] !== text) {
        boxEl.style.setProperty(name, (written[name] = text));
      }
    };

    let enter = 1;
    let progress = 1;
    let started = false;
    let raf = 0;
    let before = 0;

    const resetSettled = () => {
      write('--rv-in', 1);
      write('--rv-p', 1);
      write('--rv-bloom', 0);
      write('--rv-settled', 1);
      for (let i = 0; i < 3; i++) write(`--rv-c${i}`, 0);
      for (let s = 0; s < 5; s++) write(`--rv-s${s}`, 0);
    };

    const tick = (now: number) => {
      raf = 0;
      const box = boxEl.getBoundingClientRect();
      const pinH = pinEl.offsetHeight;
      if (!box.height || !pinH) return;

      const runway = Math.max(0, box.height - pinH);
      if (reduced.matches || runway <= 2) {
        resetSettled();
        before = 0;
        return;
      }

      const dt = before ? clamp(now - before, 1, 64) : 16;
      before = now;

      const vh = window.innerHeight;
      const targetTop = Math.max(76, (vh - pinH) / 2);
      const enterStart = vh * 0.92;
      const goalIn = smooth(clamp((enterStart - box.top) / Math.max(120, enterStart - targetTop), 0, 1));
      const goalP = clamp((targetTop - box.top) / runway, 0, 1);

      // Gentle damping matches scrollStory.ts so non-smooth wheels still glide calmly.
      const step = !started ? 1 : 1 - Math.exp(-dt / 120);
      started = true;

      let busy = false;
      const follow = (from: number, to: number) => {
        if (Math.abs(to - from) < 0.0015) return to;
        busy = true;
        return from + (to - from) * step;
      };

      enter = follow(enter, goalIn);
      progress = follow(progress, goalP);

      // Light blooms gently through the middle of the pause and settles cleanly at both ends.
      const bloom = Math.sin(progress * Math.PI);
      // Once past the checkpoint, settle all quotes equally crisp.
      const settled = smooth(clamp((progress - 0.86) / 0.14, 0, 1));

      write('--rv-in', enter);
      write('--rv-p', progress);
      write('--rv-bloom', bloom);
      write('--rv-settled', settled);

      // Whisper spotlight travels smoothly across the three quotes.
      const centers = [0.16, 0.5, 0.84];
      for (let i = 0; i < 3; i++) {
        write(`--rv-c${i}`, bell(progress, centers[i], 0.34) * (1 - settled));
      }
      // Subtle sequential shimmer across the five stars.
      for (let s = 0; s < 5; s++) {
        write(`--rv-s${s}`, bell(progress, 0.12 + s * 0.16, 0.22));
      }

      if (busy) wake();
      else before = 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    reduced.addEventListener?.('change', wake);
    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      reduced.removeEventListener?.('change', wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section data-track-section="reviews" className="reviews-section border-t border-rule bg-paper">
      <div ref={checkpointRef} className="reviews-checkpoint">
        <div ref={pinRef} className="reviews-pin">
          <div aria-hidden className="reviews-light" />
          <div className={`${SHELL} relative z-[1]`}>
            <div className="reviews-head mb-[clamp(2.5rem,5vh,4rem)] text-center">
              <div className="mb-5 flex justify-center gap-[5px]">
                {[0, 1, 2, 3, 4].map((s) => (
                  <span
                    key={s}
                    className="reviews-star material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1", '--rv-s': `var(--rv-s${s})` } as React.CSSProperties}
                  >
                    star
                  </span>
                ))}
              </div>
              <Kicker center className="reviews-kicker">
                {de ? 'Unvergessliche Erinnerungen' : 'Unforgettable memories'}
              </Kicker>
              <h2 className="mt-[0.8rem] font-display text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.04] tracking-[-0.015em]">
                {de ? 'Worte meiner Gäste' : 'Words from my guests'}
              </h2>
            </div>

            <div className="reviews-grid grid grid-cols-1 border-t border-rule min-[820px]:grid-cols-3">
              <span aria-hidden className="reviews-rule-trace" />
              {reviews.map((review, i) => (
                <div
                  key={i}
                  style={{ '--rv-c': `var(--rv-c${i})` } as React.CSSProperties}
                  className={`reviews-card flex flex-col px-[clamp(1.4rem,2.5vw,2.4rem)] py-[2.6rem] ${i < reviews.length - 1 ? 'border-b border-rule min-[820px]:border-b-0 min-[820px]:border-r' : ''}`}
                >
                  <p className="reviews-quote mb-[1.8rem] flex-1 font-italic text-[1.2rem] italic leading-[1.5] text-ink">
                    „{review.quote}“
                  </p>
                  <div className="font-sans text-xs font-semibold tracking-[0.04em] text-ink">{review.who}</div>
                  <div className="mt-1 font-sans text-base">
                    <a href={review.href} target="_blank" rel="noopener noreferrer" className="reviews-link">{review.src}</a>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 text-center font-sans text-base">
              <Link href="/bewertungen" className="reviews-link">{de ? 'Bewertungen und Quellen' : 'Reviews and sources'}</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Platform cards sit calmly beneath the checkpoint, rising as the pause releases */}
      <div className="relative z-[2] border-t border-rule bg-paper pb-[clamp(4rem,9vh,7rem)] pt-[clamp(2.5rem,5vh,4rem)]">
        <div className={SHELL}>
          <div className="hw-proof grid grid-cols-1 gap-8 lg:grid-cols-2">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
