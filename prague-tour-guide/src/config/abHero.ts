/**
 * Homepage hero A/B test (below 900px: phones and iPhone Duo):
 *   a = standard (evening Prague hero, default for crawlers / no-JS)
 *   b = winter   (Christmas market / organizer-positioning hero)
 *
 * Mirrors src/config/abTours.ts, kept in its own Netlify Blobs store (`ab-hero`)
 * so the two experiments never mix.
 * - `?abHero=a|b|standard|winter|1|2` forces a variant without counting it.
 * - Guests who switched statistics off see the default and are not counted.
 * - Events are posted to /api/ab-hero-event and read via /api/ab-hero-results.
 *
 * - Paused until 6 January 2027: everyone gets `b`, uncounted (`winterHomepage` in src/plan/plan.ts).
 *
 * To stop the test, set ENABLED = false: everyone gets DEFAULT_AB_HERO_VARIANT.
 */

import { mayMeasure } from '../utils/statistics';
import { isOn } from '../plan';

const ENABLED = true;
export const AB_HERO_MAX_WIDTH = 899;
/** Shown before the draw, without JavaScript and outside the test. */
export const DEFAULT_AB_HERO_VARIANT: AbHeroVariant = 'a';

export type AbHeroVariant = 'a' | 'b';
export type AbHeroEvent =
  | 'visitor'
  | 'view'
  | 'hero_cta'
  | 'hero_tours'
  | 'tour'
  | 'form'
  | 'email'
  | 'call'
  | 'whatsapp';

export const AB_HERO_NAMES: Record<AbHeroVariant, 'standard' | 'winter'> = {
  a: 'standard',
  b: 'winter',
};

export function parseAbHeroParam(raw: string | null | undefined): AbHeroVariant | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'a' || v === '1' || v === 'standard') return 'a';
  if (v === 'b' || v === '2' || v === 'winter' || v === 'organisator') return 'b';
  return null;
}

/** Draws the variant once per page load; `?abHero=` wins and is not counted. */
export function syncAbHeroAttribute(): void {
  const root = document.documentElement;
  const forced = parseAbHeroParam(new URLSearchParams(window.location.search).get('abHero'));
  if (forced) {
    root.dataset.abHero = forced;
    root.dataset.abHeroQa = '1';
    return;
  }
  if (isOn('winterHomepage')) {
    root.dataset.abHero = 'b';
    root.dataset.abHeroQa = '1'; // not a draw, so not counted
    return;
  }
  if (root.dataset.abHero || !ENABLED || !mayMeasure()) return;
  if (window.location.pathname === '/' && window.innerWidth <= AB_HERO_MAX_WIDTH) {
    root.dataset.abHero = Math.random() < 0.5 ? 'a' : 'b';
  }
}

/** Variant to render. */
export function readAbHeroRenderVariant(): AbHeroVariant {
  return parseAbHeroParam(document.documentElement.dataset.abHero) ?? DEFAULT_AB_HERO_VARIANT;
}

/** The counted variant, or null outside the test and in QA previews. */
export function getAbHeroVariant(): AbHeroVariant | null {
  if (!mayMeasure() || window.innerWidth > AB_HERO_MAX_WIDTH) return null;
  const { abHero, abHeroQa } = document.documentElement.dataset;
  return abHeroQa ? null : parseAbHeroParam(abHero);
}

/** Count one anonymous event for the visitor's hero variant (no-op outside the test / QA). */
export function trackAbHero(event: AbHeroEvent): void {
  const v = getAbHeroVariant();
  if (!v) return;
  const body = JSON.stringify({
    v,
    e: event,
    d: window.innerWidth <= AB_HERO_MAX_WIDTH ? 'm' : 'd',
    p: window.location.pathname === '/' ? 'home' : 'other',
  });
  try {
    if (!navigator.sendBeacon?.('/api/ab-hero-event', body)) {
      fetch('/api/ab-hero-event', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* counting must never break the page */
  }
}
