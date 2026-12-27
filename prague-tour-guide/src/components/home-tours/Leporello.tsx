'use client';

import React from 'react';
import Link from 'next/link';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { useScrollStory } from './scrollStory';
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

/** A fold-out strip of Prague views: it unfolds as it comes into view, then the scroll opens one panel after another. */
export function Leporello(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const { ref, item, leave } = useScrollStory(tours.length);
  return (
    <section ref={ref} {...props} className="story border-t border-rule">
      <div className="story-pin lep-pin">
        <div className={`${SHELL} flex items-end justify-between gap-x-10`}>
          <Heading de={de} oneLine />
          <p className="m-0 max-w-[21rem] font-body text-[1.125rem] leading-[1.5] text-ink-soft">{leadText(de)}</p>
        </div>
        <ul className="lep" onPointerLeave={leave}>
          {tours.map((tour, i) => (
            <li key={tour.id} className="lep-fold" data-side={i % 2 ? 'back' : 'front'}>
              <Link href={tour.href} className="lep-link" {...item(i)}>
                <span className="lep-photo">
                  <ResponsivePicture
                    src={tour.photo.src}
                    alt=""
                    sizes={`(min-width: 2000px) ${Math.round(41 * Math.max(1, tour.photo.ratio))}vw, ${Math.round(740 * Math.max(0.85, tour.photo.ratio))}px`}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: POS[tour.id] }}
                  />
                </span>
                <span aria-hidden className="lep-crease" />
                <span aria-hidden className="lep-label font-display">{tour.name}</span>
                <div className="lep-card">
                  <TourName tour={tour} className="text-[clamp(2rem,min(3.1vw,5.6vh),3.1rem)] leading-[1.04] text-ivory" />
                  <p className="mb-0 mt-[clamp(0.4rem,1.3vh,0.75rem)] text-balance font-sans text-[1.125rem] leading-[1.5] text-ivory/90">{tour.places}</p>
                  <div className="mt-[clamp(0.75rem,2.2vh,1.25rem)] flex items-center gap-5 font-sans text-[1.0625rem]">
                    <span className="inline-flex min-h-[52px] items-center gap-2 rounded-lg bg-ivory px-6 font-semibold text-ink">{cta}<Arrow /></span>
                    <span className="text-ivory/90">{tour.duration}</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className={`${SHELL} lep-note m-0 text-balance font-italic text-[1.35rem] italic leading-[1.4] text-ink-soft`}>
          {de
            ? 'Leporello heißt ein solches Faltheft nach dem Diener in Mozarts „Don Giovanni“, uraufgeführt 1787 in Prag.'
            : 'A folded booklet like this is a leporello, named after the servant in Mozart’s “Don Giovanni”, first performed in Prague in 1787.'}
        </p>
      </div>
    </section>
  );
}
