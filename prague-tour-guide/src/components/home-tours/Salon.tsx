'use client';

import React from 'react';
import Link from 'next/link';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Arrow, Heading, TourName, useTours } from './shared';

/* Where each picture hangs: columns of 12, format of the photo, crop. */
const HANG: Record<string, { cols: string; box: string; pos: string; order: number }> = {
  castle: { cols: 'col-span-5', box: 'aspect-[3/2]', pos: '46% 40%', order: 0 },
  hidden: { cols: 'col-span-3', box: 'aspect-[3/4]', pos: '50% 60%', order: 1 },
  oldtown: { cols: 'col-span-4', box: 'aspect-[4/3]', pos: '30% 30%', order: 2 },
  german: { cols: 'col-span-4', box: 'aspect-[4/3]', pos: '44% 60%', order: 3 },
  havel: { cols: 'col-span-3', box: 'aspect-[4/5]', pos: '50% 20%', order: 4 },
  custom: { cols: 'col-span-5', box: 'aspect-[3/2]', pos: '40% 60%', order: 5 },
};

/** A small picture gallery: burgundy wall, brass frames, a lamp above each. */
export function Salon(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const wall = React.useRef<HTMLDivElement>(null);
  const [lit, setLit] = React.useState(false);
  React.useEffect(() => {
    const el = wall.current;
    if (!el || !('IntersectionObserver' in window)) return setLit(true);
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setLit(true), { rootMargin: '0px 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const hung = [...tours].sort((a, b) => HANG[a.id].order - HANG[b.id].order);
  const rows = [hung.slice(0, 3), hung.slice(3)];
  return (
    <section id="tours" {...props} className="salon pb-[clamp(4.5rem,10vh,7rem)] pt-[clamp(4rem,9vh,6.5rem)] text-ivory">
      <div className={SHELL}><Heading de={de} dark center /></div>
      <div className="salon-rail" aria-hidden />
      <div ref={wall} data-lit={lit} className={`${SHELL} salon-wall !max-w-[1400px]`}>
        {rows.map((row, r) => (
          <ul key={r} className={`m-0 grid list-none grid-cols-12 grid-rows-[auto_auto] gap-x-[clamp(28px,3.4vw,52px)] p-0 ${r ? 'mt-[clamp(4rem,7vw,6rem)]' : ''}`}>
            {row.map((tour, i) => {
              const h = HANG[tour.id];
              return (
                <li key={tour.id} className={`${h.cols} row-span-2 grid min-w-0 grid-rows-[subgrid]`}>
                  <Link href={tour.href} className="salon-piece group row-span-2 grid grid-rows-[subgrid] text-ivory no-underline hover:text-ivory" style={{ '--d': `${(r * 3 + i) * 160}ms` } as React.CSSProperties}>
                    <div className={`salon-frame ${r ? 'self-start' : 'salon-hung self-end'}`}>
                      <span aria-hidden className="salon-lamp" />
                      <div className="salon-mat">
                        <div className={`salon-photo ${h.box}`}>
                          <ResponsivePicture
                            src={tour.photo.src}
                            alt=""
                            sizes={`${Math.round(34 * Math.max(1, tour.photo.ratio))}vw`}
                            className="h-full w-full object-cover transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.04] motion-reduce:transition-none"
                            style={{ objectPosition: h.pos }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="pt-6">
                      <TourName tour={tour} className="text-[clamp(1.6rem,2.1vw,1.9rem)] leading-[1.1] text-ivory" />
                      <p className="mb-0 mt-2 text-pretty font-sans text-[1.0625rem] leading-[1.5] text-ivory/85">{tour.places}</p>
                      <p className="mb-0 mt-3 flex flex-wrap items-center gap-x-5 font-sans text-[1.0625rem]">
                        <span className="inline-flex min-h-[32px] items-center gap-2 font-semibold text-gold-lamp">
                          <span className="border-0 border-b border-solid border-gold-lamp/50 pb-0.5 transition-colors duration-300 group-hover:border-gold-lamp">{cta}</span>
                          <Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                        <span className="text-ivory/85">{tour.duration}</span>
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
