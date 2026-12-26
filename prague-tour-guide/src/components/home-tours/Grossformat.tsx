'use client';

import React from 'react';
import Link from 'next/link';
import { Reveal, SHELL } from '../site/SiteUI';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Arrow, Heading, type HomeTourItem, leadText, TourName, useTours } from './shared';

const BTN = 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-[1.5px] border-solid border-burgundy px-7 font-sans text-[1.0625rem] font-semibold transition-colors duration-300';
const OUTLINE = `${BTN} text-burgundy group-hover:bg-burgundy group-hover:text-white`;

function Card({ tour, cta, box, pos, sizes, big }: { tour: HomeTourItem; cta: string; box: string; pos: string; sizes: string; big?: boolean }) {
  return (
    <Link href={tour.href} className="group flex h-full flex-col text-ink no-underline outline-offset-8 hover:text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-burgundy">
      <div className={`relative overflow-hidden rounded-lg bg-ivory-deep ${box}`}>
        <ResponsivePicture src={tour.photo.src} alt="" sizes={sizes} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.04] motion-reduce:transition-none" style={{ objectPosition: pos }} />
        <span className="absolute bottom-3 left-3 rounded-md bg-paper/95 px-3 py-1 font-sans text-base font-medium text-ink">{tour.duration}</span>
      </div>
      <div className="mt-5 flex flex-1 flex-col items-start">
        <TourName tour={tour} className={`leading-[1.06] text-ink ${big ? 'text-[clamp(2.1rem,2.8vw,2.6rem)]' : 'text-[clamp(1.9rem,2.5vw,2.25rem)]'}`} />
        <p className="mb-5 mt-2 text-pretty font-sans text-[1.0625rem] leading-[1.5] text-ink-soft">{tour.places}</p>
        <span className={`mt-auto ${OUTLINE}`}>{cta}<Arrow /></span>
      </div>
    </Link>
  );
}

/** Bright and direct: every tour with a large photo and a button, one own route to close. */
export function Grossformat(props: React.HTMLAttributes<HTMLElement>) {
  const { de, cta, tours } = useTours();
  const by = Object.fromEntries(tours.map((tour) => [tour.id, tour]));
  const own = by.custom;
  return (
    <section id="tours" {...props} className="border-t border-rule pb-[clamp(4rem,9vh,7rem)] pt-[clamp(3.5rem,8vh,6rem)]">
      <div className={`${SHELL} !max-w-[1400px]`}>
        <div className="mb-[clamp(2.25rem,5vh,3.5rem)] flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <Heading de={de} />
          <p className="m-0 max-w-[21rem] pb-1 font-body text-[1.125rem] leading-[1.6] text-ink-soft">{leadText(de)}</p>
        </div>
        <div className="grid grid-cols-12 gap-x-[clamp(20px,2.2vw,32px)] gap-y-[clamp(3rem,6vh,4.5rem)]">
          <Reveal className="col-span-7"><Card big tour={by.castle} cta={cta} box="h-[clamp(360px,36vw,560px)]" pos="46% 38%" sizes="60vw" /></Reveal>
          <Reveal delay={90} className="col-span-5"><Card big tour={by.oldtown} cta={cta} box="h-[clamp(360px,36vw,560px)]" pos="34% 30%" sizes="56vw" /></Reveal>
          <Reveal className="col-span-4"><Card tour={by.hidden} cta={cta} box="h-[clamp(300px,28vw,430px)]" pos="50% 58%" sizes="32vw" /></Reveal>
          <Reveal delay={90} className="col-span-4"><Card tour={by.german} cta={cta} box="h-[clamp(300px,28vw,430px)]" pos="43% 60%" sizes="44vw" /></Reveal>
          <Reveal delay={180} className="col-span-4"><Card tour={by.havel} cta={cta} box="h-[clamp(300px,28vw,430px)]" pos="50% 40%" sizes="32vw" /></Reveal>
          <Reveal className="col-span-12">
            <div className="grid grid-cols-[1.25fr_1fr] overflow-hidden rounded-lg bg-ivory-deep/70">
              <ResponsivePicture src={own.photo.src} alt="" sizes="62vw" className="h-full max-h-[440px] min-h-[340px] w-full object-cover" style={{ objectPosition: '40% 62%' }} />
              <div className="flex flex-col items-start justify-center p-[clamp(28px,3.4vw,56px)]">
                <TourName tour={own} className="text-[clamp(2.2rem,3.4vw,3rem)] leading-[1.06] text-ink" />
                <p className="mb-6 mt-3 font-sans text-[1.125rem] leading-[1.55] text-ink-soft">{own.places}.</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={`/book?tour=${encodeURIComponent(own.title)}#contact-title`} className={`${BTN} bg-burgundy text-white no-underline hover:border-burgundy-deep hover:bg-burgundy-deep hover:text-white`}>
                    {de ? 'Unverbindlich anfragen' : 'Send free enquiry'}
                  </Link>
                  <Link href={own.href} className="inline-flex min-h-[48px] items-center font-sans text-[1.0625rem] font-semibold text-burgundy underline decoration-burgundy/40 underline-offset-[6px] hover:text-burgundy hover:decoration-burgundy">{cta}</Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
