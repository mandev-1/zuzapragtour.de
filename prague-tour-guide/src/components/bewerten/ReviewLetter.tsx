'use client';

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../../brand';

/** Google "G", so guests recognise where the button leads. */
const GoogleMark: React.FC = () => (
  <svg width={26} height={26} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const focusRing = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-brass';

/** Top of /bewerten below 768px: a short personal letter from Zuzana; pairs with the enquiry letter on /book. */
export function ReviewLetter({ ctaRef }: { ctaRef: React.RefObject<HTMLAnchorElement | null> }) {
  return (
    <div className="bg-ivory-deep pb-6 text-ink">
      <div className="px-6 pt-2 text-center">
        <Link href="/" className={`inline-flex min-h-[44px] items-center font-display text-[1.375rem] text-ink no-underline ${focusRing}`}>ZuzaPragTour</Link>
      </div>
      <div className="mx-auto w-[calc(100%-32px)] max-w-[480px] rounded-lg bg-paper px-6 pb-6 pt-7 shadow-[0_18px_40px_-18px_rgba(26,23,20,0.28)] fold:px-5 fold:pb-5 fold:pt-5">
        <div className="flex items-start justify-between gap-4">
          <h1 className="m-0 pt-3 font-display text-[clamp(2.3rem,10.5vw,2.9rem)] font-normal leading-[1.04] tracking-[-0.015em] [text-wrap:balance]">Liebe Gäste,</h1>
          <img src="/images/guest-photo-tourguide.jpg" alt="Zuzana Manová" className="h-[118px] w-[96px] shrink-0 rounded-md object-cover [object-position:62%_0%] fold:h-[96px] fold:w-[80px]" />
        </div>
        <div className="mt-4 font-body text-[1.25rem] leading-[1.5] fold:mt-3 fold:text-[1.125rem] fold:leading-[1.42]">
          <p className="m-0">danke, dass Sie Prag mit mir entdeckt haben.</p>
          <p className="mb-0 mt-3 fold:mt-2">Erzählen Sie in ein paar Worten, wie es für Sie war? Das hilft anderen Gästen, mich zu finden.</p>
        </div>
        <p className="mb-6 mt-4 font-italic text-[2rem] italic leading-[1.1] text-burgundy fold:mb-4 fold:mt-3 fold:text-[1.75rem]">Ihre Zuzana Manová</p>
        <a
          ref={ctaRef}
          href={BRAND.googleReview}
          target="_blank"
          rel="noopener"
          className={`flex min-h-[64px] w-full items-center justify-center gap-3 rounded-lg bg-burgundy px-4 text-[1.1875rem] font-semibold text-white no-underline transition-colors duration-300 active:bg-ink ${focusRing}`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white"><GoogleMark /></span>
          Bei Google bewerten
        </a>
        <a
          href={BRAND.tripadvisorWriteReview}
          target="_blank"
          rel="noopener"
          className={`mt-3 flex min-h-[54px] w-full items-center justify-center rounded-lg border-[1.5px] border-solid border-burgundy px-4 text-[1.0625rem] font-semibold text-burgundy no-underline transition-colors duration-300 active:bg-burgundy active:text-white ${focusRing}`}
        >
          Oder bei TripAdvisor bewerten
        </a>
        <p className="mb-0 mt-3 text-center text-base text-ink-soft">Dauert etwa eine Minute.</p>
      </div>
    </div>
  );
}
