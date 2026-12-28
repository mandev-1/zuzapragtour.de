'use client';

/**
 * Counts homepage hero A/B test events (src/config/abHero.ts):
 * - `visitor` once per page load, `view` every time the homepage opens;
 * - `hero_cta` / `hero_tours` when links inside the hero section are clicked;
 * - `tour`, `form`, `email`, `call`, `whatsapp` clicks anywhere on the site
 *   so downstream journeys remain attributed to the visitor's hero variant.
 */

import React from 'react';
import { usePathname } from 'next/navigation';
import {
  getAbHeroVariant,
  syncAbHeroAttribute,
  trackAbHero,
  type AbHeroEvent,
} from '../config/abHero';

let seen = false;

function eventForLink(href: string): AbHeroEvent | null {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return 'whatsapp';
  if (href.startsWith('tel:')) return 'call';
  if (href.startsWith('mailto:')) return 'email';
  if (/\/(book|contact)(#|\?|$)/.test(href)) return 'form';
  if (/\/tours\/[^/?#]+/.test(href)) return 'tour';
  return null;
}

export default function AbHeroTracker() {
  const pathname = usePathname();

  React.useEffect(() => {
    syncAbHeroAttribute();
    const v = getAbHeroVariant();
    if (!v || pathname !== '/') return;
    if (!seen) {
      seen = true;
      trackAbHero('visitor');
    }
    trackAbHero('view');
  }, [pathname]);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.closest('[data-no-track]')) return;
      const inHero = window.location.pathname === '/' && Boolean(a.closest('[data-track-section="hero"]'));
      if (inHero && a.getAttribute('href')?.startsWith('/book')) trackAbHero('hero_cta');
      if (inHero && a.getAttribute('href') === '#touren') trackAbHero('hero_tours');
      const event = eventForLink(a.href);
      if (event) trackAbHero(event);
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
