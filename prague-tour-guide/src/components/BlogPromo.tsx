'use client';

import React from 'react';
import { ResponsivePicture } from './site/ResponsivePicture';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '../context/LanguageContext';

const PROMO_SLUG = 'vaclav-havel-tour-prague';
const SHOW_DELAY_MS = 4000;
// A reminder is shown at most once while this page is open, without persistent tracking.
let shown = false;

const BlogPromo: React.FC = () => {
  const pathname = usePathname();
  const { language } = useLanguage();
  const [visible, setVisible] = React.useState(false);
  const [exiting, setExiting] = React.useState(false);

  const isHidden =
    ['/', '/blog', '/privacy', '/terms', '/impressum'].includes(pathname) ||
    pathname === `/blog/${PROMO_SLUG}` ||
    (pathname ?? '').startsWith('/bewert') || // /bewerten and /bewertungen
    // Landing pages: their mobile contact bar sits where the promo would.
    (pathname ?? '').startsWith('/prag/') ||
    // Sales pages: the promo led readers away from tours and the form.
    (pathname ?? '').startsWith('/tours') ||
    pathname === '/book' ||
    pathname === '/contact';

  React.useEffect(() => {
    if (isHidden) return;
    if (shown) return;
    const timer = window.setTimeout(() => {
      setVisible(true);
      shown = true;
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isHidden]);

  const dismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExiting(true);
    setTimeout(() => setVisible(false), 300);
  };

  if (isHidden || !visible) return null;

  const title    = language === 'de' ? 'Václav Havel in Prag'          : 'Václav Havel in Prague';
  const subtitle = language === 'de' ? 'Ein Spaziergang der Freiheit →' : 'A Walking Tour of Freedom →';
  const eyebrow  = language === 'de' ? 'Leseempfehlung'                 : 'Featured';

  return (
    <div data-track-section="blog-promo" className={`fixed bottom-5 right-5 z-40 w-72 overflow-hidden bg-paper shadow-md ring-1 ring-stone-200 transition-all duration-300 sm:w-80 ${exiting ? 'translate-y-4 scale-95 opacity-0' : 'animate-[slideUp_0.4s_ease-out]'}`}>
      <Link href={`/blog/${PROMO_SLUG}`} className="group block">
        <div className="relative h-28 overflow-hidden">
          <ResponsivePicture src="/images/blog-havel.jpg" alt={title} sizes="320px" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
        <div className="px-4 pb-4 pt-3">
          <p className="mb-1 font-eyebrow text-eyebrow uppercase text-stone-400">{eyebrow}</p>
          <p className="font-headline text-sm leading-snug text-ink">{title}</p>
          <p className="mt-0.5 font-label text-xs text-stone-500">{subtitle}</p>
        </div>
      </Link>
      <button onClick={dismiss} className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/50" aria-label="Close">
        <span className="text-sm leading-none">&times;</span>
      </button>
    </div>
  );
};

export default BlogPromo;
