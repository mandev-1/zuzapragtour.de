'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';

export function LegalLinks() {
  const { language } = useLanguage();
  const de = language === 'de';
  return (
    <nav data-no-track aria-label={de ? 'Rechtliches' : 'Legal'} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[0.9375rem]">
      <Link href="/privacy" className="py-2 !text-inherit hover:underline">{de ? 'Datenschutz' : 'Privacy'}</Link>
      <Link href="/impressum" className="py-2 !text-inherit hover:underline">{de ? 'Impressum' : 'Legal notice'}</Link>
      <Link href="/terms" className="py-2 !text-inherit hover:underline">{de ? 'AGB' : 'Terms'}</Link>
    </nav>
  );
}
