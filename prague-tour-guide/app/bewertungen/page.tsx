import type { Metadata } from 'next';
import BewertungenPage from '../../src/screens/BewertungenPage';
import { BRAND } from '../../src/brand';

const title = 'Bewertungen: Stadtführung mit Zuzana Manová in Prag';
const description =
  'Was Gäste über ihre private Stadtführung in Prag mit Zuzana Manová schreiben: Bewertungen im Wortlaut, mit Links zu TripAdvisor, TourHQ und Google.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${BRAND.domain}/bewertungen` },
  openGraph: {
    images: [BRAND.shareImage],
    title,
    description,
    url: `${BRAND.domain}/bewertungen`,
    type: 'website',
  },
};

export default function Page() {
  return <BewertungenPage />;
}
