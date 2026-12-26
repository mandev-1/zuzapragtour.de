'use client';

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../../brand';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Stars } from '../site/SiteUI';

/** Google "G", so guests recognise where the button leads. */
export const GoogleMark: React.FC = () => (
  <svg width={26} height={26} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const focusRing = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-brass';

/**
 * Top of /bewerten on phones and the Duo: a short personal letter from Zuzana;
 * pairs with the enquiry letter on /book. One filled button (Google), so
 * nothing competes with it; TripAdvisor stays visible as a link.
 *
 * Phone and Fold front: greeting beside the photo, then the request and the button.
 * Duo portrait: large photo left, text right, button across the full width.
 * Duo landscape: photo over the full height, everything else beside it.
 */
export function ReviewLetter({ ctaRef }: { ctaRef: React.RefObject<HTMLAnchorElement | null> }) {
  return (
    <div className="text-ink">
      <div className="px-6 pt-2 text-center duo-tall:pt-4">
        <Link href="/" className={`inline-flex min-h-[44px] items-center font-display text-[1.375rem] text-ink no-underline ${focusRing}`}>ZuzaPragTour</Link>
      </div>
      <div className="mx-auto mt-1 grid w-[calc(100%-32px)] max-w-[480px] grid-cols-[1fr_116px] gap-x-4 rounded-xl border border-solid border-rule-soft bg-bewerten-m-card p-5 shadow-[0_24px_48px_-24px_rgba(79,22,32,0.28)] duo-tall:mt-3 duo-tall:w-[calc(100%-56px)] duo-tall:max-w-none duo-tall:grid-cols-[232px_1fr] duo-tall:gap-x-8 duo-tall:p-8 duo:w-[calc(100%-64px)] duo:max-w-[820px] duo:grid-cols-[38%_1fr] duo:gap-x-8 duo:p-5">
        {/* The crop is built from width and offset: the face fills the frame on every screen. */}
        <div className="relative col-start-2 row-start-1 aspect-[4/5] self-start overflow-hidden rounded-lg bg-ivory-deep duo-tall:col-start-1 duo-tall:row-span-2 duo-tall:aspect-auto duo-tall:min-h-[290px] duo-tall:self-stretch duo:col-start-1 duo:row-span-3 duo:aspect-auto duo:self-stretch">
          <ResponsivePicture
            src="/images/guest-tourguide.jpg"
            alt="Zuzana Manová"
            sizes="(min-width: 760px) 900px, (min-width: 600px) 560px, 390px"
            loading="eager"
            className="absolute left-[-144%] top-[-14%] h-auto w-[333%] max-w-none duo-tall:left-[-88%] duo-tall:top-[-6%] duo-tall:w-[240%] duo:left-[-122%] duo:top-[-6%] duo:w-[300%]"
          />
        </div>

        <div className="col-start-1 row-start-1 self-center duo-tall:col-start-2 duo-tall:self-end duo:col-start-2 duo:self-end">
          <h1 className="m-0 whitespace-nowrap font-display text-[clamp(1.9rem,9vw,2.3rem)] font-normal leading-[1.04] tracking-[-0.015em] duo-tall:text-[2.9rem] duo:text-[2.6rem]">Liebe Gäste,</h1>
          <p className="mb-0 mt-2.5 font-body text-[1.125rem] leading-[1.4] duo-tall:mt-4 duo-tall:text-[1.3125rem] duo-tall:leading-[1.45] duo:text-[1.25rem]">danke, dass Sie Prag mit mir entdeckt haben.</p>
        </div>

        <div className="col-span-2 mt-4 duo-tall:col-span-1 duo-tall:col-start-2 duo-tall:mt-3 duo-tall:self-start duo:col-span-1 duo:col-start-2 duo:mt-2">
          <p className="m-0 font-body text-[1.25rem] leading-[1.42] [text-wrap:pretty] duo-tall:text-[1.3125rem] duo-tall:leading-[1.45] duo:text-[1.25rem]">
            Wie war es für Sie? Ihre Bewertung hilft anderen Gästen, mich zu finden.
          </p>
          <p className="mb-0 mt-3 whitespace-nowrap font-italic text-[1.875rem] italic leading-[1.1] text-burgundy duo-tall:mt-4 duo:mt-2">Ihre Zuzana Manová</p>
        </div>

        <div className="col-span-2 mt-5 text-center duo-tall:mt-7 duo:col-span-1 duo:col-start-2 duo:mt-4">
          <Stars size={30} className="!text-gold-lamp duo-tall:!gap-1" />
          <a
            ref={ctaRef}
            href={BRAND.googleReview}
            target="_blank"
            rel="noopener"
            className={`mt-2 flex min-h-[66px] w-full items-center justify-center gap-3 rounded-lg bg-burgundy px-4 text-[1.25rem] font-semibold text-white no-underline transition-colors duration-300 hover:bg-burgundy-deep active:bg-burgundy-deep duo-tall:min-h-[72px] duo-tall:text-[1.375rem] duo:min-h-[60px] ${focusRing}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white"><GoogleMark /></span>
            Bei Google bewerten
          </a>
          <p className="mb-0 mt-3 text-base leading-[1.4] text-ink-soft duo-tall:text-[1.125rem] duo:mt-2">
            <strong className="font-semibold text-ink">Ein Satz genügt.</strong> Dauert etwa 1 Minute.
          </p>
          <a
            href={BRAND.tripadvisorWriteReview}
            target="_blank"
            rel="noopener"
            className={`-mb-2 mt-1 inline-flex min-h-[48px] items-center px-3 text-[1.0625rem] font-medium text-burgundy underline decoration-burgundy/40 underline-offset-[5px] duo:mt-0 ${focusRing}`}
          >
            Lieber bei TripAdvisor bewerten
          </a>
        </div>
      </div>
    </div>
  );
}
