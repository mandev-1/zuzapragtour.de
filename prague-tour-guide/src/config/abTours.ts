/**
 * Desktop homepage tours A/B test (from 900px up; mobile keeps HomeMobile):
 *   a = Leporello (fold-out strip of Prague photos driven by scroll)
 *   b = Bühne / Večerní scéna (evening stage with sliding ticket driven by scroll)
 *
 * How it works
 * - netlify/edge-functions/ab-tours.ts assigns a variant 50/50 on GET `/`,
 *   stores it in the `zpt_ab_tours` cookie (60 days) and injects
 *   `data-ab-tours="a|b"` into <html> before first paint.
 * - `?ab=a|b|leporello|buehne|1|2` forces a variant for QA/preview and sets
 *   `zpt_ab_tours_qa=1` so those visits are excluded from counts (`?ab=off` clears).
 * - Anonymous events are counted in the `ab-tours` Netlify Blobs store via
 *   netlify/functions/ab-tours-event.mjs (read via /api/ab-tours-results).
 * - Existing own analytics (src/utils/analytics.ts) also tags visits with `v`.
 *
 * To end the test: set ENABLED = false in netlify/edge-functions/ab-tours.ts
 * (everyone gets DEFAULT_AB_TOURS_VARIANT), or ship the winner and remove the loser.
 */

import { cookie as readCookie, mayMeasure, setCookie } from '../utils/consent';

export const AB_TOURS_COOKIE = 'zpt_ab_tours';
export const AB_TOURS_QA_COOKIE = 'zpt_ab_tours_qa';
export const AB_TOURS_MIN_WIDTH = 900;
/** Shown to crawlers/bots and when the edge function has not assigned a variant. */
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


/**
 * Mirrors cookie / query-param overrides onto <html data-ab-tours>.
 * Needed when a visitor lands on another page and navigates client-side to `/`,
 * and when previewing locally in `next dev` without the Netlify Edge Function.
 */
export function syncAbToursAttribute(): void {
  if (!mayMeasure()) return;
  const root = document.documentElement;
  const param = new URLSearchParams(window.location.search).get('ab');
  if (param === 'off') {
    delete root.dataset.abToursQa;
    const cookie = parseAbToursParam(readCookie(AB_TOURS_COOKIE));
    if (cookie) root.dataset.abTours = cookie;
    return;
  }
  const forced = parseAbToursParam(param);
  if (forced) {
    root.dataset.abTours = forced;
    root.dataset.abToursQa = '1';
    return;
  }
  let stored = parseAbToursParam(readCookie(AB_TOURS_COOKIE));
  // The initial HTML often predates the first choice. Assign without a reload.
  if (!stored && location.pathname === '/' && window.innerWidth >= AB_TOURS_MIN_WIDTH) {
    stored = Math.random() < 0.5 ? 'a' : 'b';
    setCookie(AB_TOURS_COOKIE, stored, 60);
  }
  if (!stored) return;
  root.dataset.abTours = stored;
  if (readCookie(AB_TOURS_QA_COOKIE) === '1') root.dataset.abToursQa = '1';
}

/** Active variant for rendering (returns forced preview variant too). */
export function readAbToursRenderVariant(): AbToursVariant {
  if (typeof document === 'undefined') return DEFAULT_AB_TOURS_VARIANT;
  const forced = parseAbToursParam(new URLSearchParams(window.location.search).get('ab'));
  if (forced) return forced;
  if (!mayMeasure()) return DEFAULT_AB_TOURS_VARIANT;
  const attr = parseAbToursParam(document.documentElement.dataset.abTours);
  if (attr) return attr;
  const cookie = parseAbToursParam(readCookie(AB_TOURS_COOKIE));
  if (cookie) return cookie;
  return DEFAULT_AB_TOURS_VARIANT;
}

/** The visitor's counted variant, or null when outside the test or in QA mode. */
export function getAbToursVariant(): AbToursVariant | null {
  if (!mayMeasure() || window.innerWidth < AB_TOURS_MIN_WIDTH) return null;
  if (readCookie(AB_TOURS_QA_COOKIE) === '1' || document.documentElement.dataset.abToursQa) return null;
  const v = document.documentElement.dataset.abTours || readCookie(AB_TOURS_COOKIE);
  return parseAbToursParam(v);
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
