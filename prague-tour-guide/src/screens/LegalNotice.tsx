'use client';

import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { PageBanner } from '../components/site/SiteUI';
import { ProviderDetails, DisputeResolution } from '../components/ProviderDetails';
import '../styles/legal-wide.css';

export default function LegalNotice() {
  const de = useLanguage().language === 'de';
  return (
    <div className="premium-inner legal-wide">
      <PageBanner kicker={de ? 'Rechtliches' : 'Legal'} title={de ? 'Impressum' : 'Legal notice'} />
      <div className="legal-spread mx-auto max-w-[720px] space-y-8 px-6 py-12">
        <section>
          <h2 className="mb-4 font-news text-3xl">{de ? 'Anbieterin und redaktionell Verantwortliche' : 'Service provider and editorial contact'}</h2>
          <ProviderDetails de={de} />
        </section>
        <section className="border-t border-rule pt-8">
          <h2 className="mb-4 font-news text-3xl">{de ? 'Verbraucherschlichtung' : 'Consumer disputes'}</h2>
          <DisputeResolution de={de} />
        </section>
        <div className="flex flex-wrap gap-6 font-hanken text-burgundy underline underline-offset-4">
          <Link href="/privacy">{de ? 'Datenschutz' : 'Privacy'}</Link>
          <Link href="/terms">{de ? 'Allgemeine Geschäftsbedingungen' : 'Terms and conditions'}</Link>
        </div>
      </div>
    </div>
  );
}
