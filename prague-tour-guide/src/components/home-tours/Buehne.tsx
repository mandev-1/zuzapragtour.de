'use client';

import React from 'react';
import Link from 'next/link';
import { isChristmas } from '../../config/season';
import { SeasonLayer, useSeason } from '../season/SeasonLayer';
import { SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { useScrollStory } from './scrollStory';
import { Arrow, Heading, TourName, useTours } from './shared';

const POS: Record<string, string> = {
  castle: 'min(0px, 49vw - 79vh) 40%', // the tower on the right, without the scaffolding behind it where the window allows
  oldtown: '22% 30%',
  custom: '30% 60%',
  hidden: '50% 62%',
  german: '36% 60%',
  havel: '50% 16%',
};

/** Photos from December to February. The other tours have an evening photo that suits every season. */
const WINTER: Record<string, { src: string; pos: string; ratio: number }> = {
  castle: { src: '/images/prague-castle-st-vitus-snow-portrait-pexels-original-name__pexels-photo-30907355.jpg', pos: '50% 0%', ratio: 0.75 },
  oldtown: { src: '/images/old-town-bridge-tower-snow-cropped-pexels-original-name__pexels-photo-18634907.jpg', pos: '50% 30%', ratio: 1.1 },
  custom: { src: '/images/charles-bridge-statue-castle-snow-pexels-original-name__pexels-photo-15020781.jpg', pos: '48% 50%', ratio: 1.5 },
};
/** Until Three Kings' Day, as long as the tree stands on the square. */
const CHRISTMAS_TREE = { src: '/images/old-town-square-astronomical-clock-christmas-tree-snow-pexels-original-name__pexels-photo-19099383.jpg', pos: '80% 50%', ratio: 1.5 };

/** Snow lying on the upper edge of the ticket. */
const SnowCap = () => (
  <svg aria-hidden viewBox="0 0 424 30" preserveAspectRatio="none" className="stage-snowcap">
    <path d="M2 21C0 13 9 9 22 10 42 3 70 6 92 7c26-6 58-4 80 0 30-5 62-3 88 1 28-6 62-5 86 0 24-4 48-3 64 3 11 0 15 6 12 11-3 5-12 4-17 1-6 6-17 5-23 0-9 3-20 2-27-2-7 9-21 8-27 1-14 3-31 2-43-1-6 5-15 5-20 0-17 4-39 3-54 0-6 10-22 10-28 1-15 3-33 2-45-1-7 6-18 5-23 0-15 3-32 3-45 0-6 8-20 8-26 1-9 3-20 3-27 0-5 4-13 4-17-1Z" fill="#fff" />
    <path d="M8 19c40-5 90 1 140-2s100 3 150 0 90 2 116 0" fill="none" stroke="#C9D8EC" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
  </svg>
);

/** Where the tour starts, short enough for the ticket (tour.*.meetingPoint in full on the tour page). */
const MEET: Record<string, { de: string; en: string }> = {
  castle: { de: 'Haupttor am Burgplatz', en: 'Main gate, Castle Square' },
  oldtown: { de: 'Jan-Hus-Denkmal, Altstädter Ring', en: 'Jan Hus Monument, Old Town Square' },
  custom: { de: 'Ihr Hotel oder ein Ort Ihrer Wahl', en: 'Your hotel or a place of your choice' },
  hidden: { de: 'nach Vereinbarung', en: 'by arrangement' },
  german: { de: 'Carolinum, Ovocný trh', en: 'Carolinum, Ovocný trh' },
  havel: { de: 'Nationalmuseum, Wenzelsplatz', en: 'National Museum, Wenceslas Square' },
};

/** Breaks a list of places only between them: "Astronomische Uhr" stays on one line. */
const unbroken = (places: string) =>
  places.split(', ').map((place, i, all) => (
    <React.Fragment key={place}>
      {i > 0 && ' '}
      <span className={place.length < 26 ? 'whitespace-nowrap' : undefined}>{place}{i < all.length - 1 && ','}</span>
    </React.Fragment>
  ));

/** An evening stage: the scroll moves through the names of the tours, and the photo and the ticket on it change with them. */
export function Buehne(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const { ref, item, photo, seen, now } = useScrollStory(tours.length, { photoAside: true });
  const winter = useSeason() === 'winter';
  const photos = tours.map((tour) => {
    const snowy = winter ? (tour.id === 'oldtown' && isChristmas(new Date()) ? CHRISTMAS_TREE : WINTER[tour.id]) : undefined;
    return snowy ?? { ...tour.photo, pos: POS[tour.id] };
  });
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
                  key={photos[i].src}
                  src={photos[i].src}
                  alt=""
                  sizes={photos[i].ratio < 1 ? '64vw' : '100vw'}
                  style={{ objectPosition: photos[i].pos }}
                />
              )}
            </div>
          ))}
          {winter && <SeasonLayer snow className="absolute inset-0 h-full w-full" />}
          <div className="stage-light" />
        </div>
        <div className={SHELL}>
          <Heading de={de} dark />
          <ul className="stage-list">
            {tours.map((tour, i) => (
              <li key={tour.id} style={{ '--i': i, '--o': `var(--o${i})` } as React.CSSProperties}>
                <Link href={tour.href} {...item(i)} className="stage-row text-ivory no-underline hover:text-ivory">
                  <div className="stage-name" data-name={tour.name}><TourName tour={tour} /></div>
                  <span className="stage-time font-sans">{tour.duration}</span>
                  <Arrow className="stage-go" />
                  <span className="sr-only">{tour.places}.</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* The whole photo opens the tour it shows. For keyboard and screen readers the list has the same links. */}
        <div {...photo} className="stage-side">
          <Link href={tours[now].href} aria-hidden tabIndex={-1} className="stage-view">
            <span className="stage-ticket">
              <span className="stage-card">
                {tours.map((tour, i) => (
                  <span key={tour.id} className="stage-ink font-sans text-ink-soft" style={{ '--i': i } as React.CSSProperties}>
                    <span className="stage-title font-display text-burgundy">{tour.name}</span>
                    <span className="stage-places">{unbroken(tour.places)}</span>
                    <span className="stage-facts">
                      <span><b>{de ? 'Dauer' : 'Length'}</b>{tour.duration}</span>
                      <span><b>{de ? 'Treffpunkt' : 'Meeting point'}</b>{MEET[tour.id]?.[de ? 'de' : 'en']}</span>
                    </span>
                  </span>
                ))}
              </span>
              {winter && <SnowCap />}
              <span className="stage-stub font-sans font-semibold text-ivory"><Arrow />{cta}</span>
            </span>
          </Link>
          {/* Straight to the enquiry form with this tour picked */}
          <Link
            href={`/book?tour=${encodeURIComponent(tours[now].title)}#contact-title`}
            aria-label={`${de ? 'Diese Tour anfragen' : 'Enquire about this tour'}: ${tours[now].name}`}
            className="stage-ask font-sans font-semibold no-underline"
          >
            {de ? 'Diese Tour anfragen' : 'Enquire about this tour'}<Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
