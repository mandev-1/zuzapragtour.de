'use client';

import React from 'react';
import Link from 'next/link';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Arrow, Heading, leadText, TourName, useTours } from './shared';

/* Subject of each photo in the middle, so a closed panel shows it too. */
const POS: Record<string, string> = {
  castle: '42% 40%',
  oldtown: '34% 30%',
  custom: '32% 60%',
  hidden: '50% 60%',
  german: '43% 60%',
  havel: '52% 40%',
};

/** A fold-out strip of Prague views: six panels, the one under the pointer opens. */
export function Leporello(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const [open, setOpen] = React.useState(0);
  return (
    <section id="tours" {...props} className="lep-section border-t border-rule pb-[clamp(3.5rem,8vh,5.5rem)] pt-[clamp(3rem,7vh,5rem)]">
      <div className={`${SHELL} mb-[clamp(1.75rem,4vh,2.75rem)] flex flex-wrap items-end justify-between gap-x-12 gap-y-4`}>
        <Heading de={de} />
        <p className="m-0 max-w-[21rem] pb-1 font-body text-[1.125rem] leading-[1.6] text-ink-soft">{leadText(de)}</p>
      </div>
      <div className="lep" data-open={open}>
        {[tours.slice(0, 3), tours.slice(3)].map((row, r) => (
          <ul key={r} className="lep-row">
            {row.map((tour, i) => {
              const n = r * 3 + i;
              return (
                <li key={tour.id} className="lep-fold" data-open={open === n} data-side={n % 2 ? 'back' : 'front'}>
                  {/* Move, not enter: the strip also slides under a resting mouse. */}
                  <Link href={tour.href} className="lep-link" onPointerMove={() => setOpen(n)} onFocus={() => setOpen(n)}>
                    <span className="lep-photo">
                      <ResponsivePicture
                        src={tour.photo.src}
                        alt=""
                        sizes={`${Math.round(700 * Math.max(0.85, tour.photo.ratio))}px`}
                        className="h-full w-full object-cover"
                        style={{ objectPosition: POS[tour.id] }}
                      />
                    </span>
                    <span aria-hidden className="lep-crease" />
                    <span aria-hidden className="lep-label font-display">{tour.name}</span>
                    <div className="lep-card">
                      <TourName tour={tour} className="text-[clamp(2.2rem,3.1vw,3.1rem)] leading-[1.04] text-ivory" />
                      <p className="mb-0 mt-3 text-balance font-sans text-[1.125rem] leading-[1.5] text-ivory/90">{tour.places}</p>
                      <div className="mt-5 flex items-center gap-5 font-sans text-[1.0625rem]">
                        <span className="inline-flex min-h-[52px] items-center gap-2 rounded-lg bg-ivory px-6 font-semibold text-ink">{cta}<Arrow /></span>
                        <span className="text-ivory/90">{tour.duration}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
      <p className={`${SHELL} mb-0 mt-7 text-balance font-italic text-[1.35rem] italic leading-[1.4] text-ink-soft`}>
        {de
          ? 'Leporello heißt ein solches Faltheft nach dem Diener in Mozarts „Don Giovanni“, uraufgeführt 1787 in Prag.'
          : 'A folded booklet like this is a leporello, named after the servant in Mozart’s “Don Giovanni”, first performed in Prague in 1787.'}
      </p>
    </section>
  );
}
