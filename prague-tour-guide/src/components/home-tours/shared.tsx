'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { tours } from '../../data/tours';
import { TOUR_PHOTOS } from '../../data/tourPhotos';
import { Kicker } from '../site/SiteUI';

/* Sharper than the 747px photo of the tour page: the museum steps, where the tour starts. */
const PHOTOS = {
  ...TOUR_PHOTOS,
  havel: { src: '/images/national-museum-prague-night-portrait-wikimedia-original-name__2026-National-Museum-Prague.jpg', pos: '50% 40%', ratio: 0.75 },
};

/** The six tours as the homepage shows them: short name, places, length, photo. */
export function useTours() {
  const { t, language } = useLanguage();
  const de = language !== 'en';
  const tx = (key: string) => t(key as any);
  return {
    de,
    cta: de ? 'Tour ansehen' : 'View tour',
    tours: tours.map((tour) => ({
      id: tour.id,
      href: `/tours/${de ? tour.slugDe : tour.slug}`,
      name: tx(`tour.${tour.id}.shortTitle`),
      // "Prager Burg – Stadtführung …": the rest is only for screen readers and Google.
      rest: tx(tour.titleKey).split(/ [–—] /)[1] as string | undefined,
      title: tx(tour.titleKey),
      places: tx(`tour.${tour.id}.homePlaces`),
      duration: tx(tour.durationKey).replace(/(\d)-(\d)/, '$1–$2'),
      photo: PHOTOS[tour.id as keyof typeof PHOTOS],
    })),
  };
}

export type HomeTourItem = ReturnType<typeof useTours>['tours'][number];

export function TourName({ tour, className = '' }: { tour: HomeTourItem; className?: string }) {
  return (
    <h3 className={`m-0 text-balance font-display font-normal tracking-[-0.01em] ${className}`}>
      {tour.name}
      {tour.rest && <span className="sr-only"> – {tour.rest}</span>}
    </h3>
  );
}

export function Heading({ de, dark, center, className = '' }: { de: boolean; dark?: boolean; center?: boolean; className?: string }) {
  const em = `font-italic italic ${dark ? 'text-gold-lamp' : 'text-burgundy'}`;
  return (
    <div className={`${center ? 'text-center' : ''} ${className}`}>
      <Kicker tone={dark ? 'lamp' : 'brass'} center={center}>{de ? 'Sechs private Touren auf Deutsch' : 'Six private tours in German'}</Kicker>
      <h2 className={`mb-0 mt-4 font-display text-[clamp(2.4rem,4.2vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.015em] ${dark ? 'text-ivory' : 'text-ink'}`}>
        {de ? <>Jede Tour beginnt<br />mit Ihrer <em className={em}>Neugier</em>.</> : <>Every tour begins<br />with your <em className={em}>curiosity</em>.</>}
      </h2>
    </div>
  );
}

export const leadText = (de: boolean) =>
  de ? 'Nur Sie, Ihre Begleitung und Zuzana. Immer privat, immer auf Deutsch.' : 'Just you, your company and Zuzana. Always private, always in German.';

export const Arrow = ({ className = '' }: { className?: string }) => (
  <span aria-hidden className={`material-symbols-outlined text-[20px] ${className}`}>arrow_forward</span>
);
