'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AVATAR_SRC } from './Portrait';
import { Stars } from './SiteUI';

/** Who guides and what guests say: portrait, name and TripAdvisor rating. */
export function GuideNote({ className = '', starsClass = '' }: { className?: string; starsClass?: string }) {
  const { language } = useLanguage();
  const de = language !== 'en';
  return (
    <div className={`flex items-center gap-3 font-sans text-base leading-[1.45] ${className}`}>
      <img src={AVATAR_SRC} alt="" width={52} height={52} className="h-[52px] w-[52px] shrink-0 rounded-full object-cover" />
      <div>
        <div className="font-semibold">{de ? 'Mit Zuzana Manová, seit 1986' : 'With Zuzana Manová, since 1986'}</div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Stars size={15} className={starsClass} />
          {de ? '4,9 von 5 auf TripAdvisor' : '4.9 of 5 on TripAdvisor'}
        </div>
      </div>
    </div>
  );
}
