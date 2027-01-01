/**
 * Desktop homepage tours A/B test (from 900px up; mobile keeps HomeMobile):
 *   a = Leporello (fold-out strip of Prague photos driven by scroll)
 *   b = Bühne / Večerní scéna (evening stage with sliding ticket driven by scroll)
 *
 * How it works
 * - The browser draws a variant 50/50 when the homepage opens and keeps it in
 *   <html data-ab-tours> until the page is reloaded. Nothing is stored on the
 *   device, so a returning guest may see the other version.
 * - `?ab=a|b|leporello|buehne|1|2` shows a variant without counting that visit.
 * - Guests who switched the statistics off see the default and are not counted.
 * - Anonymous events are counted in the `ab-tours` Netlify Blobs store via
 *   netlify/functions/ab-tours-event.mjs (read via /api/ab-tours-results).
 * - Existing own analytics (src/utils/analytics.ts) also tags visits with `v`.
 *
 * - Paused until 6 January 2027: everyone gets `b`, uncounted (`winterHomepage` in src/plan/plan.ts).
 *
 * To stop the test, set ENABLED = false: everyone gets the default (Bühne).
 */

import { mayMeasure } from '../utils/statistics';
import { isOn } from '../plan';

const ENABLED = true;
export const AB_TOURS_MIN_WIDTH = 900;
/** Shown before the draw, without JavaScript and outside the test. */
export const DEFAULT_AB_TOURS_VARIANT: AbToursVariant = 'b';

export type AbToursVariant = 'a' | 'b';
export type AbToursEvent =
  | 'visitor'
  | 'view'
  | 'tour_home'
  | 'tour'
  | 'form'
  | 'email'
  | 'call'
  | 'whatsapp'
  | 'enquiry';

export const AB_TOURS_NAMES: Record<AbToursVariant, 'leporello' | 'buehne'> = {
  a: 'leporello',
  b: 'buehne',
};

export function parseAbToursParam(raw: string | null | undefined): AbToursVariant | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'a' || v === '1' || v === 'leporello') return 'a';
  if (v === 'b' || v === '2' || v === 'buehne' || v === 'stage') return 'b';
  return null;
}

/** Draws the variant once per page load; `?ab=` wins and is not counted. */
export function syncAbToursAttribute(): void {
  const root = document.documentElement;
  const forced = parseAbToursParam(new URLSearchParams(window.location.search).get('ab'));
  if (forced) {
    root.dataset.abTours = forced;
    root.dataset.abToursQa = '1';
    return;
  }
  if (isOn('winterHomepage')) {
    root.dataset.abTours = 'b';
    root.dataset.abToursQa = '1'; // not a draw, so not counted
    return;
  }
  if (root.dataset.abTours || !ENABLED || !mayMeasure()) return;
  if (window.location.pathname === '/' && window.innerWidth >= AB_TOURS_MIN_WIDTH) {
    root.dataset.abTours = Math.random() < 0.5 ? 'a' : 'b';
  }
}

/** Variant to render. */
export function readAbToursRenderVariant(): AbToursVariant {
  return parseAbToursParam(document.documentElement.dataset.abTours) ?? DEFAULT_AB_TOURS_VARIANT;
}

/** The counted variant, or null outside the test and in previews. */
export function getAbToursVariant(): AbToursVariant | null {
  if (!mayMeasure() || window.innerWidth < AB_TOURS_MIN_WIDTH) return null;
  const { abTours, abToursQa } = document.documentElement.dataset;
  return abToursQa ? null : parseAbToursParam(abTours);
}

/** Count one anonymous event for the visitor's variant (no-op outside the test / QA). */
export function trackAbTours(event: AbToursEvent): void {
  const v = getAbToursVariant();
  if (!v) return;
  const body = JSON.stringify({
    v,
    e: event,
    d: window.innerWidth >= AB_TOURS_MIN_WIDTH ? 'd' : 'm',
    p: window.location.pathname === '/' ? 'home' : 'other',
  });
  try {
    if (!navigator.sendBeacon?.('/api/ab-tours-event', body)) {
      fetch('/api/ab-tours-event', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* counting must never break the page */
  }
}
