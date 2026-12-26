'use client';

/**
 * Tours — premium "quiet-luxury editorial" tours index (0005 facelift).
 *
 * Rebuilt 1:1 from the handoff prototype (Zuza Prague Tours.dc.html · #/tours):
 * an inner-page banner, then six rows, each a single real <a>, closing on a
 * dark band with a cream outline CTA + a large phone link. Photo, short name,
 * places and the outlined button match the homepage cards and the tour page;
 * below 820px the length sits on the photo and the text is cut to the places.
 *
 * Real data/routes/i18n preserved: rows link to /tours/<slug> (the bespoke tour
 * deep-links to /book with itself preselected); SEO H1 stays `tours.page.heading`.
 */

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../utils/translations';
import { tours } from '../data/tours';
import { BRAND } from '../brand';
import { TOUR_PHOTOS } from '../data/tourPhotos';
import { Kicker, Btn, Reveal, Stars, SHELL } from './site/SiteUI';
import { GuideNote } from './site/GuideNote';
import { ResponsivePicture } from './site/ResponsivePicture';
import { Action, WhatsAppButton } from './home-mobile/parts';

/* Per-tour positioning badge (premium microcopy from the mockup, bilingual).
   `gold` renders the antique-brass flag capsule; the rest fold into the meta line. */
const BADGES: Record<string, { de: string; en: string; gold?: boolean }> = {
  castle: { de: 'Beliebt', en: 'Most popular', gold: true },
  oldtown: { de: 'Museums-akkreditiert', en: 'Museum-accredited', gold: true },
  custom: { de: 'Maßgeschneidert', en: 'Bespoke', gold: true },
  hidden: { de: 'Abseits der Pfade', en: 'Off the beaten path' },
  german: { de: 'Deutschsprachig', en: 'German-language' },
  havel: { de: 'Moderne Geschichte', en: 'Modern history' },
};

const Tours: React.FC = () => {
  const { t, language } = useLanguage();
  const de = language !== 'en';
  const [heading, headingRest] = t('tours.page.heading').split(/ [–—] /);

  return (
    <div className="premium-inner text-ink antialiased">
      {/* ── Page banner (eyebrow + SEO H1 + sub + trust row) ───── */}
      <header className="border-rule pb-2 pt-6 min-[820px]:border-b min-[820px]:pb-[clamp(2.5rem,5vh,4rem)] min-[820px]:pt-[clamp(2.5rem,6vw,4.5rem)]">
        <div className={SHELL}>
          <Kicker className="max-[819px]:!hidden">{t('tours.page.kicker')}</Kicker>
          <h1 className="m-0 font-display text-[clamp(2.2rem,9.5vw,3rem)] font-normal min-[820px]:mt-4 min-[820px]:text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.04] tracking-[-0.015em] text-ink [text-wrap:balance]">
            {heading}
            {headingRest && <span className="max-[819px]:sr-only"> – {headingRest}</span>}
          </h1>
          <GuideNote className="mt-3.5 text-ink min-[820px]:hidden" />
          <p className="mt-[1.4rem] hidden max-w-[40rem] min-[820px]:block font-body text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.65] text-ink-soft">
            {t('tours.page.lead')}
          </p>
          <div className="mt-6 hidden flex-wrap items-center gap-[0.55rem] min-[820px]:flex">
            <Stars size={16} />
            <span className="font-sans text-[0.98rem] text-ink-soft">
              {de ? '4,9 von 5 · 19 Bewertungen auf TripAdvisor' : '4.9 of 5 · 19 reviews on TripAdvisor'}
            </span>
          </div>
        </div>
      </header>

      {/* ── Tours — alternating editorial rows ─────────────────── */}
      <section className={`${SHELL} pt-4 min-[820px]:pt-[clamp(2.5rem,5vh,4rem)] pb-10 min-[820px]:pb-[clamp(4rem,9vh,7rem)]`}>
        {tours.map((tour, index) => {
          const slug = de && tour.slugDe ? tour.slugDe : tour.slug;
          const title = t(tour.titleKey as TranslationKey);
          const duration = t(tour.durationKey as TranslationKey).replace(/(\d)-(\d)/, '$1–$2');
          // "Prager Burg – Stadtführung …": the name large, the rest under it.
          const [name, nameRest] = title.split(/ [–—] /);
          const photo = TOUR_PHOTOS[tour.id];
          const badge = BADGES[tour.id];
          const goldFlag = badge?.gold ? (de ? badge.de : badge.en) : null;
          const secondary = badge && !badge.gold ? (de ? badge.de : badge.en) : de ? 'Privatführung' : 'Private tour';
          const facts = `${duration} · ${secondary}`;

          const isCustom = tour.id === 'custom';
          const dest = isCustom
            ? `/book?tour=${encodeURIComponent(title)}#contact-title`
            : `/tours/${slug}`;
          const cta = isCustom ? (de ? 'Unverbindlich anfragen' : 'Send free enquiry') : de ? 'Tour ansehen' : 'View tour';
          const ariaLabel = `${title} — ${facts}. ${cta}.`;

          const flip = index % 2 === 1; // even rows (0-indexed odd): image on the right
          const isLast = index === tours.length - 1;

          // The first tour is on the first screen: show it at once, without the fade.
          const Row = index === 0 ? 'div' : Reveal;

          return (
            <Row key={tour.id}>
              <Link
                href={dest}
                aria-label={ariaLabel}
                className={`group grid grid-cols-1 items-center gap-x-6 gap-y-3.5 border-rule py-5 text-inherit no-underline hover:text-inherit min-[600px]:grid-cols-2 min-[820px]:gap-[clamp(2rem,5vw,4.5rem)] min-[820px]:border-t min-[820px]:py-[clamp(2.5rem,5vh,4rem)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-burgundy ${
                  isLast ? 'min-[820px]:border-b' : ''
                }`}
              >
                {/* Media — rounded, soft-shadowed, zoom on hover */}
                <div className={flip ? 'min-[820px]:order-2' : ''}>
                  <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-ivory-deep fold:aspect-[16/9] min-[600px]:aspect-[5/4] min-[820px]:shadow-[0_8px_24px_rgba(26,23,20,0.08)]">
                    <ResponsivePicture
                      src={photo.src}
                      alt=""
                      sizes="(min-width: 1240px) 820px, (min-width: 600px) 65vw, 110vw"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="h-full w-full max-w-none object-cover transition-transform duration-[900ms] ease-brand group-hover:scale-[1.05] motion-reduce:transition-none"
                      style={{ objectPosition: photo.pos, width: photo.width }}
                    />
                    <span className="absolute bottom-2.5 left-2.5 rounded-md bg-paper/95 px-3 py-1 font-sans text-base font-medium text-ink min-[820px]:hidden">
                      {duration} · {de ? 'privat' : 'private'}
                    </span>
                  </div>
                </div>

                {/* Text */}
                <div className="min-w-0">
                  <div className="hidden flex-wrap items-center gap-[0.9rem] min-[820px]:flex">
                    <span className="font-display text-[1.05rem] tracking-[0.1em] text-brass-deep">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden className="h-px w-[34px] bg-brass/70" />
                    {goldFlag && (
                      <span className="inline-flex items-center rounded-full border border-[rgba(123,88,0,0.35)] px-[0.8rem] py-[0.35rem] font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] text-gold-olive">
                        {goldFlag}
                      </span>
                    )}
                  </div>

                  <h2 className="m-0 font-display min-[820px]:mt-[0.9rem] text-[clamp(1.9rem,3.4vw,2.8rem)] font-normal leading-[1.06] tracking-[-0.015em] text-ink">
                    {name}
                    {nameRest && (
                      <>
                        <span className="sr-only"> – </span>
                        <span className="mt-2 hidden font-sans text-[1.125rem] leading-[1.4] tracking-normal text-ink-soft min-[820px]:block">{nameRest}</span>
                      </>
                    )}
                  </h2>

                  <div className="my-[1rem] hidden items-center min-[820px]:flex gap-[0.5rem] font-sans text-[1rem] text-ink-soft">
                    <span className="material-symbols-outlined text-[18px] text-brass-deep" aria-hidden>
                      schedule
                    </span>
                    {facts}
                  </div>

                  <p className="mb-3 mt-1 font-sans text-[1.0625rem] leading-[1.45] text-ink-soft min-[820px]:hidden">
                    {t(`tour.${tour.id}.homePlaces` as TranslationKey)}
                  </p>
                  <p className="mb-[1.7rem] hidden max-w-[34rem] min-[820px]:block font-body text-[1.1rem] leading-[1.72] text-ink-soft">
                    {t(tour.descriptionKey as TranslationKey)}
                  </p>

                  <span className="flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-[1.5px] border-solid border-burgundy px-8 font-sans text-[1.0625rem] font-semibold text-burgundy transition-colors duration-300 group-hover:bg-burgundy group-hover:text-white group-active:bg-burgundy group-active:text-white min-[820px]:inline-flex">
                    {cta}
                    <span className="material-symbols-outlined text-[20px]" aria-hidden>
                      arrow_forward
                    </span>
                  </span>
                </div>
              </Link>
            </Row>
          );
        })}
      </section>

      {/* ── Closing CTA — quiet dark band ──────────────────────── */}
      <section className="bg-ink text-ivory">
        <div className={`${SHELL} py-10 text-center min-[820px]:py-[clamp(4rem,9vh,6.5rem)]`}>
          <span className="hidden items-center justify-center gap-[0.9rem] min-[820px]:inline-flex font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-stone-400">
            <span aria-hidden className="h-px w-7 bg-brass" />
            {de ? 'Bereit zu beginnen?' : 'Ready to begin?'}
            <span aria-hidden className="h-px w-7 bg-brass" />
          </span>
          <h2 className="mx-auto mt-0 max-w-[24ch] min-[820px]:mt-[1.2rem] font-display text-[clamp(2rem,4vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.015em] text-ivory">
            {de ? (
              <>
                Erzählen Sie mir, was Sie{' '}
                <em className="font-italic italic text-gold-lamp">interessiert</em>.
              </>
            ) : (
              <>
                Tell me what <em className="font-italic italic text-gold-lamp">intrigues</em> you.
              </>
            )}
          </h2>
          {/* Below 820px: the same large buttons as on the homepage */}
          <div className="mx-auto mt-6 flex max-w-[30rem] flex-col gap-3 min-[820px]:hidden">
            <WhatsAppButton className="w-full" />
            <Action href="/book#contact-title" className="w-full">
              {de ? 'Unverbindlich anfragen' : 'Send free enquiry'}
            </Action>
            <p className="m-0 font-sans text-base text-ivory/85">
              {de ? 'Kostenlos. Antwort in der Regel unter 24 Stunden.' : 'Free of charge. Reply usually within 24 hours.'}
            </p>
            <a href={`tel:${BRAND.phoneRaw}`} className="inline-flex min-h-[48px] items-center justify-center font-sans text-[1.25rem] font-semibold text-ivory no-underline">
              {BRAND.phone}
            </a>
          </div>
          <div className="mt-[1.8rem] hidden flex-wrap items-center justify-center gap-x-7 gap-y-4 min-[820px]:flex">
            <Btn href="/book#contact-title" variant="cream" arrow>
              {de ? 'Unverbindliche Anfrage' : 'Send an enquiry'}
            </Btn>
            <a
              href={`tel:${BRAND.phoneRaw}`}
              className="border-b border-ivory/55 pb-[3px] font-sans text-[1.15rem] font-semibold text-ivory transition-colors duration-300 hover:border-ivory"
            >
              {BRAND.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Tours;
