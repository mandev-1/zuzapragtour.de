import { BRAND } from '../brand';

/**
 * Real guest reviews, quoted word for word from the public profiles (seen by the
 * owner on 2026-12-26). The English texts are translations and say so.
 * The homepage shows the first three (its scroll scene is timed for three);
 * /bewertungen shows them all.
 */
export const ALL_REVIEWS = [
  { site: 'TripAdvisor', href: BRAND.tripadvisor,
    de: { quote: 'Dank der persönlichen und authentischen Art unseres Guides konnten wir Prag aus einer ganz besonderen Perspektive kennenlernen.', who: 'Christian E', src: 'TripAdvisor, Juli 2026' },
    en: { quote: 'Thanks to our guide’s personal and authentic manner, we got to know Prague from a very special perspective.', who: 'Christian E', src: 'TripAdvisor, July 2026, translated' } },
  { site: 'TripAdvisor', href: BRAND.tripadvisor,
    de: { quote: 'Zuza hat uns Prag ganz individuell erleben lassen mit wunderbaren, auch sehr persönlichen Erlebnissen und Geschichten.', who: 'Ado', src: 'TripAdvisor, Juni 2026' },
    en: { quote: 'Zuza let us experience Prague in a very individual way, with wonderful and also very personal experiences and stories.', who: 'Ado', src: 'TripAdvisor, June 2026, translated' } },
  { site: 'TourHQ', href: BRAND.tourhq,
    de: { quote: 'Recht herzlichen Dank für die tolle und sehr schöne Stadtführung, liebe Zuzana, das hast du sehr gut gemacht. Es war eine super individuelle Führung.', who: 'Christian', src: 'TourHQ' },
    en: { quote: 'Many thanks for the great and very lovely city tour, dear Zuzana, you did it very well. It was a wonderfully individual tour.', who: 'Christian', src: 'TourHQ, translated' } },
];

export const REVIEWS = ALL_REVIEWS.slice(0, 3);

/** Where the reviews live. Ratings only where the number was seen; update both together. */
export const PLATFORMS = [
  { site: 'TripAdvisor', href: BRAND.tripadvisor,
    de: '4,9 von 5 aus 19 Bewertungen, Stand Oktober 2026',
    en: '4.9 out of 5 from 19 reviews, as of October 2026' },
  { site: 'TourHQ', href: BRAND.tourhq,
    de: '5,0 von 5 aus 1 Bewertung, Stand Dezember 2026',
    en: '5.0 out of 5 from 1 review, as of December 2026' },
  { site: 'Google', href: BRAND.googleProfile,
    de: 'Bewertungen im Google-Unternehmensprofil',
    en: 'Reviews in the Google business profile' },
];
