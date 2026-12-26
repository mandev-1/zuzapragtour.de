'use client';

import React from 'react';
import Link from 'next/link';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Arrow, Heading, TourName, useTours } from './shared';

const POS: Record<string, string> = {
  castle: '30% 40%',
  oldtown: '22% 30%',
  custom: '30% 60%',
  hidden: '50% 62%',
  german: '36% 60%',
  havel: '50% 16%',
};

/** An evening stage: the tours on the left, the photo of the active one fills the rest. */
export function Buehne(props: React.HTMLAttributes<HTMLElement>) {
  const { de, tours } = useTours();
  const [active, setActive] = React.useState(0);
  // Only the first photo is fetched until the visitor reaches for the list.
  const [warm, setWarm] = React.useState(false);
  return (
    <section id="tours" {...props} className="relative isolate overflow-hidden bg-[#1B1112] text-ivory">
      <div aria-hidden className="stage-photo absolute inset-y-0 left-[36vw] right-0 -z-10">
        {tours.map((tour, i) => (
          <div key={tour.id} className={`absolute inset-0 overflow-hidden transition-opacity duration-[1100ms] ease-out motion-reduce:transition-none ${i === active ? 'opacity-100' : 'opacity-0'}`}>
            {(warm || i === active) && (
              <ResponsivePicture
                src={tour.photo.src}
                alt=""
                sizes={tour.photo.ratio < 1 ? '64vw' : '96vw'}
                className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${i === active ? 'scale-100' : 'scale-[1.08]'}`}
                style={{ objectPosition: POS[tour.id] }}
              />
            )}
          </div>
        ))}
      </div>
      <div className={`${SHELL} flex min-h-[min(100svh,980px)] flex-col justify-center py-[clamp(4.5rem,10vh,6.5rem)]`}>
        <div className="w-[min(100%,630px)]">
          <Heading de={de} dark />
          <ul className="-mx-5 mb-0 mt-8 list-none p-0" onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)}>
            {tours.map((tour, i) => {
              const on = i === active;
              return (
                <li key={tour.id}>
                  <Link
                    href={tour.href}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className={`grid grid-cols-[minmax(0,1fr)_auto_24px] items-center gap-x-6 rounded-lg px-5 py-3 no-underline outline-offset-[-3px] transition-colors duration-200 [&_*]:transition-colors [&_*]:duration-200 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-lamp ${on ? 'bg-ivory text-ink hover:text-ink' : 'text-ivory hover:text-ivory'}`}
                  >
                    <span className="min-w-0">
                      <TourName tour={tour} className={`text-[clamp(1.75rem,2.5vw,2.2rem)] leading-[1.15] ${on ? 'text-burgundy' : ''}`} />
                      <span className={`mt-0.5 block font-sans text-base leading-[1.4] ${on ? 'text-ink-soft' : 'text-ivory/80'}`}>{tour.places}</span>
                    </span>
                    <span className={`whitespace-nowrap font-sans text-base ${on ? 'text-ink-soft' : 'text-ivory/80'}`}>{tour.duration}</span>
                    <Arrow className={`!text-[24px] !transition-[color,opacity,transform] ${on ? 'text-burgundy' : '-translate-x-2 opacity-0'}`} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
