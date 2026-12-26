'use client';

/**
 * Counts desktop homepage tours A/B test events (src/config/abTours.ts):
 * - `visitor` once per browser (localStorage `zpt_ab_tours_seen`), `view` on
 *   every homepage load;
 * - `tour_home` when a tour link inside the homepage `#tours` section is clicked;
 * - `tour`, `form`, `email`, `call`, `whatsapp` clicks anywhere on the site
 *   so downstream journeys remain attributed to the visitor's variant.
 * Form submissions are counted as `enquiry` in Contact.tsx.
 */

import React from 'react';
import { usePathname } from 'next/navigation';
import {
  getAbToursVariant,
  syncAbToursAttribute,
  trackAbTours,
  type AbToursEvent,
} from '../config/abTours';

const SEEN_KEY = 'zpt_ab_tours_seen';

function eventForLink(href: string): AbToursEvent | null {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return 'whatsapp';
  if (href.startsWith('tel:')) return 'call';
  if (href.startsWith('mailto:')) return 'email';
  if (/\/(book|contact)(#|\?|$)/.test(href)) return 'form';
  if (/\/tours\/[^/?#]+/.test(href)) return 'tour';
  return null;
}

export default function AbToursTracker() {
  const pathname = usePathname();

  React.useEffect(() => {
    syncAbToursAttribute();
    const v = getAbToursVariant();
    if (!v || pathname !== '/') return;
    try {
      if (localStorage.getItem(SEEN_KEY) !== v) {
        localStorage.setItem(SEEN_KEY, v);
        trackAbTours('visitor');
      }
    } catch {
      /* storage blocked: skip unique count */
    }
    trackAbTours('view');
  }, [pathname]);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.closest('[data-no-track]')) return;
      const event = eventForLink(a.href);
      if (!event) return;
      if (event === 'tour' && window.location.pathname === '/' && a.closest('#tours')) {
        trackAbTours('tour_home');
      }
      trackAbTours(event);
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
