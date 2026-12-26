'use client';

/**
 * A short seasonal note for the homepages: mulled wine in winter, a Czech
 * lager in summer, each with an article to match (German only, so the English
 * version shows no link).
 */

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSeason } from './SeasonLayer';

const NOTES = {
  winter: {
    de: 'Leise Gassen, frühe Lichter und danach ein heißer Glühwein.',
    en: 'Quiet lanes, early lights and a hot mulled wine afterwards.',
    href: '/blog/prag-im-winter',
    link: 'Elf Erlebnisse für den Winter',
  },
  summer: {
    de: 'Goldenes Licht, stille Gärten und danach ein kühles Pils.',
    en: 'Golden light, quiet gardens and a cold lager afterwards.',
    href: '/blog/waldstein-garten-prag',
    link: 'Den Waldstein-Garten entdecken',
  },
};

const STEAM = 'animate-steam motion-reduce:animate-none motion-reduce:opacity-50';

/** Glass mug of svařák: red wine, a slice of orange, a cinnamon stick, steam. */
function MulledWine() {
  const id = React.useId().replace(/:/g, ''); // both homepages are in the same HTML
  return (
    <svg viewBox="0 0 150 170" aria-hidden="true" className="mx-auto block w-[132px] overflow-visible">
      <defs>
        <linearGradient id={`${id}mw-wine`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#5A0F1C" />
          <stop offset="0.45" stopColor="#9C2233" />
          <stop offset="1" stopColor="#4A0B16" />
        </linearGradient>
        <linearGradient id={`${id}mw-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="0.2" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`${id}mw-stick`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6B3A1D" />
          <stop offset="0.5" stopColor="#A8683A" />
          <stop offset="1" stopColor="#5E3117" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#B9A48A" strokeWidth="3" strokeLinecap="round">
        <path className={STEAM} d="M46 46c-7-9 7-14 0-24s4-13 1-19" />
        <path className={STEAM} style={{ animationDelay: '-1.4s' }} d="M66 42c-7-9 7-15 0-26s4-14 1-21" />
        <path className={STEAM} style={{ animationDelay: '-2.7s' }} d="M86 46c-7-9 7-14 0-24s4-13 1-19" />
      </g>
      <ellipse cx="66" cy="160" rx="46" ry="5" fill="#1A1714" opacity="0.12" />
      <path d="M105 78h10c13 0 20 9 20 23s-9 24-22 24h-11" fill="none" stroke="#CFC4B2" strokeWidth="8" strokeLinecap="round" />
      <path d="M105 76h10c13 0 20 9 20 23" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      <path d="M88 84 101 36l8 2-12 48Z" fill={`url(#${id}mw-stick)`} />
      <ellipse cx="105" cy="37" rx="4.2" ry="2.2" transform="rotate(15 105 37)" fill="#4A2611" />
      <path d="M26 72h80l-5 74c-.5 7-5 11-12 11H43c-7 0-11.5-4-12-11Z" fill={`url(#${id}mw-wine)`} />
      <ellipse cx="66" cy="72" rx="40" ry="8" fill="#7A1A29" />
      <g transform="rotate(-14 46 70)">
        <circle cx="46" cy="66" r="19" fill="#D9771F" />
        <circle cx="46" cy="66" r="16.5" fill="#FBE3B4" />
        <circle cx="46" cy="66" r="14.5" fill="#EE9A35" />
        <path d="M46 51.5v29M31.5 66h29M35.7 55.7l20.6 20.6M56.3 55.7 35.7 76.3" stroke="#FBE3B4" strokeWidth="1.6" />
      </g>
      <path d="M26 72c0 4.5 18 8 40 8s40-3.5 40-8l-5 74c-.5 7-5 11-12 11H43c-7 0-11.5-4-12-11Z" fill={`url(#${id}mw-wine)`} opacity="0.93" />
      <path d="M24 62h84l-6 84c-.6 8-6 13-14 13H44c-8 0-13.4-5-14-13Z" fill={`url(#${id}mw-glass)`} stroke="#CFC4B2" strokeWidth="2" strokeLinejoin="round" />
      <path d="M37 88l3.5 50" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

/** Half-litre mug of lager with a proper head of foam. */
function Lager() {
  const id = React.useId().replace(/:/g, ''); // both homepages are in the same HTML
  return (
    <svg viewBox="0 0 150 170" aria-hidden="true" className="mx-auto block w-[132px] overflow-visible">
      <defs>
        <linearGradient id={`${id}la-beer`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#F6C445" />
          <stop offset="0.55" stopColor="#E09A1F" />
          <stop offset="1" stopColor="#B86F10" />
        </linearGradient>
        <linearGradient id={`${id}la-foam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F1E4C6" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="161" rx="46" ry="5" fill="#1A1714" opacity="0.12" />
      <path d="M103 66h12c12 0 19 8 19 20v24c0 12-7 20-19 20h-12" fill="none" stroke="#DDC79A" strokeWidth="10" strokeLinecap="round" />
      <path d="M103 63h12c12 0 20 9 20 21" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
      <path d="M24 44h80v104c0 6-4 10-10 10H34c-6 0-10-4-10-10Z" fill={`url(#${id}la-beer)`} />
      <g fill="#FFF3CF">
        {[[42, 146, 1.8, 0], [58, 150, 2.3, -1.1], [74, 144, 1.7, -2.2], [88, 149, 2.1, -0.6], [50, 134, 1.5, -2.9], [81, 132, 1.6, -1.7]].map(([x, y, r, delay]) => (
          <circle key={x} cx={x} cy={y} r={r} className="animate-fizz motion-reduce:animate-none" style={{ animationDelay: `${delay}s` }} />
        ))}
      </g>
      <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.32">
        <path d="M38 78v64M56 78v64M74 78v64M92 78v64" />
      </g>
      <path d="M24 148c0 6 4 10 10 10h60c6 0 10-4 10-10v-2c0 4-4 6-10 6H34c-6 0-10-2-10-6Z" fill="#FFFFFF" opacity="0.4" />
      <path d="M22 60c-9-2-11-17-1-21-2-13 14-19 22-11 6-11 23-11 28 0 8-8 22-4 22 7 13-1 18 13 11 20-2 3-4 4-6 5-2 11-9 11-11 1-7 5-16 5-22 1-4 12-13 11-15 0-8 5-20 5-28-2Z" fill={`url(#${id}la-foam)`} />
      <path d="M31 40c2-6 8-8 13-5M57 31c4-5 11-4 13 1M84 38c5-2 9 1 10 5" fill="none" stroke="#DDCBA2" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** `lineClass` and `link` carry the look of the page it sits on. */
export function SeasonNote({ className, lineClass, link }: {
  className: string;
  lineClass: string;
  link: (href: string, label: string) => React.ReactNode;
}) {
  const { language } = useLanguage();
  const de = language !== 'en';
  // The prerendered page needs one of them, so what follows never jumps.
  const season = useSeason() ?? 'summer';
  const note = NOTES[season];
  return (
    <section data-track-section="season" className={`text-center ${className}`}>
      {season === 'winter' ? <MulledWine /> : <Lager />}
      <p className={`mx-auto [text-wrap:balance] ${lineClass}`}>{de ? note.de : note.en}</p>
      {de && link(note.href, note.link)}
    </section>
  );
}
