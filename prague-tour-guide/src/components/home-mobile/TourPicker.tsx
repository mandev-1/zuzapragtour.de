'use client';

import React from 'react';
import Link from 'next/link';
import { Reveal } from '../site/SiteUI';
import { SERIF, TEXT, TourPhoto, useHome } from './parts';

const STEP =
  'grid h-[52px] w-[52px] place-items-center rounded-lg border-[1.5px] border-solid border-burgundy bg-transparent text-burgundy transition-[background-color,color,opacity] hover:bg-burgundy hover:text-white disabled:pointer-events-none disabled:opacity-30';

/**
 * The six tours. Phones: one card below the other. From 600px (iPhone Duo): one
 * row to swipe, where the card on the left is the picked one and the others
 * step back; tapping one of those moves it there (.m-tours in home-mobile.css).
 */
export function TourPicker() {
  const { de, tours } = useHome();
  const row = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);

  /** How far a card is from the place of the picked one, 16px from the left edge. */
  const offset = (el: HTMLElement, card: Element) => card.getBoundingClientRect().left - el.getBoundingClientRect().left - 16;

  React.useEffect(() => {
    const el = row.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const off = Array.from(el.children, (card) => Math.abs(offset(el, card)));
      setActive(off.indexOf(Math.min(...off)));
    };
    const wake = () => {
      if (!raf && el.scrollWidth > el.clientWidth) raf = requestAnimationFrame(update);
    };
    el.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      el.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  const pick = (i: number) => {
    const el = row.current;
    const card = el?.children[i];
    if (!el || !card) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: offset(el, card), behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div className="mb-8 fold:mb-5 min-[600px]:mb-4 min-[600px]:flex min-[600px]:items-end min-[600px]:justify-between min-[600px]:gap-6">
        <h2 className={`${SERIF} text-[2.6rem] leading-[1.02] [text-wrap:balance] fold:text-[2.2rem] duo:!text-[2.35rem]`}>
          {de ? 'Jede Tour beginnt mit Ihrer Neugier.' : 'Every tour begins with your curiosity.'}
        </h2>
        <div className="hidden shrink-0 items-center gap-2 font-hanken text-[1.0625rem] text-ink-soft min-[600px]:flex">
          <span aria-live="polite" className="mr-2 whitespace-nowrap">{active + 1} {de ? 'von' : 'of'} {tours.length}</span>
          <button type="button" className={STEP} disabled={active === 0} onClick={() => pick(active - 1)} aria-label={de ? 'Vorherige Tour' : 'Previous tour'}>
            {/* arrow_back is not in the icon font of this site */}
            <span className="material-symbols-outlined rotate-180" aria-hidden>arrow_forward</span>
          </button>
          <button type="button" className={STEP} disabled={active === tours.length - 1} onClick={() => pick(active + 1)} aria-label={de ? 'Nächste Tour' : 'Next tour'}>
            <span className="material-symbols-outlined" aria-hidden>arrow_forward</span>
          </button>
        </div>
      </div>
      <div ref={row} className="m-tours grid gap-y-12">
        {tours.map((tour, i) => (
          <Reveal key={tour.id} className="h-full">
            <Link
              href={tour.href}
              data-picked={i === active}
              onClick={(e) => {
                const el = row.current;
                if (i === active || !el || el.scrollWidth <= el.clientWidth) return;
                // Hovering already highlights the card on pointer devices, and tapping
                // the CTA button explicitly asks to open the tour rather than scroll it.
                if (window.matchMedia('(hover: hover)').matches || (e.target instanceof Element && e.target.closest('.m-tour-cta'))) return;
                e.preventDefault();
                pick(i);
              }}
              className="m-tour group flex h-full flex-col text-ink no-underline hover:text-ink"
            >
              <span className="relative block">
                <TourPhoto
                  tour={tour}
                  box="m-tour-photo aspect-[3/2] rounded-lg fold:aspect-[16/9]"
                  sizes={`(min-width: 760px) 60vw, (min-width: 600px) 95vw, ${Math.round(62 * Math.max(1.5, tour.photo.ratio))}vw`}
                  className="transition-transform duration-[1200ms] ease-brand group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-md bg-paper/95 px-3 py-1 font-hanken text-base font-medium text-ink">
                  {tour.duration} · {de ? 'privat' : 'private'}
                </span>
              </span>
              <h3 className={`${SERIF} mt-4 text-[2.1rem] leading-[1.06] fold:mt-3 fold:text-[1.9rem] duo:mt-3 duo:text-[1.75rem]`}>{tour.title}</h3>
              <p className={`${TEXT} mb-4 mt-2 text-ink-soft fold:mb-3 fold:mt-1 fold:text-[1.0625rem] fold:leading-[1.45] duo:mb-3 duo:mt-1 duo:text-base duo:leading-[1.35]`}>{tour.places}</p>
              {/* Looks like the button it is; the whole card is the link. */}
              <span className="m-tour-cta mt-auto flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-[1.5px] border-solid border-burgundy font-hanken text-[1.0625rem] font-semibold text-burgundy transition-colors duration-300 group-hover:bg-burgundy group-hover:text-white group-active:bg-burgundy group-active:text-white">
                {de ? 'Tour ansehen' : 'View tour'}
                <span className="material-symbols-outlined text-[20px]" aria-hidden>arrow_forward</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
