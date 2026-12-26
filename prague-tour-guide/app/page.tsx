import type { Metadata } from 'next';
import HomePage from '../src/screens/HomePage';
import { BRAND } from '../src/brand';

export const metadata: Metadata = {
  title: { absolute: 'Prag-Stadtführerin Zuzana Manová | ZuzaPragTour' },
  description:
    'Zuzana Manová – deutschsprachige Prag-Expertin & Spezialistin für private Stadtführungen seit 1986. Zertifizierte Führungen durch Altstadt, Karlsbrücke, Prager Burg & Jüdisches Viertel. Über 40 Jahre Erfahrung. Jetzt buchen!',
  alternates: {
    canonical: `${BRAND.domain}/`,
    languages: { de: `${BRAND.domain}/`, en: `${BRAND.domain}/` },
  },
  openGraph: {
    title: 'Private Stadtführungen in Prag auf Deutsch',
    description:
      'Mit Zuzana Manová, zertifizierter Stadtführerin seit 1986. Karlsbrücke, Prager Burg und Altstadt, ganz persönlich.',
    url: `${BRAND.domain}/`,
    images: [BRAND.shareImage],
    type: 'website',
  },
};

export default function Page() {
  return <HomePage />;
}
