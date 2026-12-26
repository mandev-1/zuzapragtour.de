import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { TRIPADVISOR_LISTING_URL } from '../constants/tripAdvisor';

/** Render locally. TripAdvisor only receives a request if the visitor follows the link. */
export default function TripAdvisorWidget() {
  const { t } = useLanguage();
  return (
    <div data-track-section="tripadvisor" className="flex items-center justify-center rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6">
      <a href={TRIPADVISOR_LISTING_URL} target="_blank" rel="noopener noreferrer"
        className="flex flex-col items-center gap-1 text-center text-ink no-underline">
        <span className="text-2xl tracking-widest text-brass-deep" aria-hidden>★★★★★</span>
        <span className="font-headline text-lg font-semibold">TripAdvisor</span>
        <span className="font-label text-sm">{t('home.tripadvisor.badge.rating')} · {t('home.tripadvisor.badge.reviewCount')}</span>
        <span className="mt-2 font-label text-sm font-semibold text-burgundy underline underline-offset-4">
          {t('home.tripadvisor.viewAll')}
        </span>
      </a>
    </div>
  );
}
