'use client';

import React from 'react';
import Link from 'next/link';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { useScrollStory } from './scrollStory';
import { Arrow, Heading, TourName, useTours, type HomeTourItem } from './shared';

const POS: Record<string, string> = {
  castle: 'min(0px, 49vw - 79vh) 40%', // the tower on the right, without the scaffolding behind it where the window allows
  oldtown: '22% 30%',
  custom: '30% 60%',
  hidden: '50% 62%',
  german: '36% 60%',
  havel: '50% 16%',
};

const NAME = 'text-[clamp(1.6rem,min(2.5vw,3.8vh),2.2rem)] leading-[1.15]';

/** Places under the name and the length of the tour, the same in both copies of the list. */
function Details({ tour, name, soft }: { tour: HomeTourItem; name: React.ReactNode; soft: string }) {
  return (
    <>
      <span className="min-w-0">
        {name}
        <span className={`mt-0.5 block truncate font-sans text-base leading-[1.4] ${soft}`}>{tour.places}</span>
      </span>
      <span className={`whitespace-nowrap font-sans text-base ${soft}`}>{tour.duration}</span>
    </>
  );
}

/** An evening stage: a ticket glides down the list of tours with the scroll and the photo behind changes with it. */
export function Buehne(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const { ref, item, leave, seen } = useScrollStory(tours.length);
  // How much of the stage photo i and the later ones cover, from below.
  const cover = (i: number) => (i ? `calc(0 ${tours.slice(i).map((_, n) => `+ var(--o${i + n})`).join(' ')})` : '1');
  return (
    <section ref={ref} {...props} className="story bg-[#1B1112] text-ivory">
      <div className="story-pin stage-pin">
        <div aria-hidden className="stage-photo">
          {tours.map((tour, i) => (
            <div key={tour.id} className="stage-shot" style={{ '--r': cover(i), '--next': cover(i + 1) } as React.CSSProperties}>
              {i <= seen + 2 && (
                <ResponsivePicture
                  src={tour.photo.src}
                  alt=""
                  sizes={tour.photo.ratio < 1 ? '64vw' : '100vw'}
                  style={{ objectPosition: POS[tour.id] }}
                />
              )}
            </div>
          ))}
        </div>
        <div className={`${SHELL} relative`}>
          <Heading de={de} dark />
          <div className="stage-list" onPointerLeave={leave}>
            <ul className="m-0 list-none p-0">
              {tours.map((tour, i) => (
                <li key={tour.id}>
                  <Link href={tour.href} {...item(i)} className="stage-row text-ivory no-underline hover:text-ivory">
                    <Details tour={tour} name={<TourName tour={tour} className={NAME} />} soft="text-ivory/80" />
                  </Link>
                </li>
              ))}
            </ul>
            {/* The same list in dark ink, visible only through the ticket */}
            <div aria-hidden className="stage-card">
              <div className="stage-ink">
                {tours.map((tour) => (
                  <div key={tour.id} className="stage-row">
                    <Details tour={tour} name={<span className={`block font-display tracking-[-0.01em] text-burgundy ${NAME}`}>{tour.name}</span>} soft="text-ink-soft" />
                  </div>
                ))}
              </div>
              <span className="stage-stub bg-burgundy font-sans text-[1.0625rem] font-semibold text-ivory">{cta}<Arrow /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
