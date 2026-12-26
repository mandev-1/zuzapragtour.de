import type { Metadata } from 'next';
import LegalNotice from '../../src/screens/LegalNotice';

export const metadata: Metadata = {
  title: 'Impressum',
  alternates: { canonical: '/impressum' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <LegalNotice />;
}
