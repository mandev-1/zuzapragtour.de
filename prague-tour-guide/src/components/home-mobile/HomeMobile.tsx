'use client';

/**
 * The homepage below 900px (phones and the iPhone Duo): a full-screen evening
 * photo, then a calm paper ground with one large photo at a time. From 900px up
 * the homepage is `Home`; `HomePage` shows one or the other. The header look for
 * this page is in home-mobile.css.
 */

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../../brand';
import { Reveal } from '../site/SiteUI';
import { Portrait } from '../site/Portrait';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { SeasonNote } from '../season/SeasonNote';
import { Action, EnquiryBar, FOG, HeroPhoto, HomeFooter, LANTERN, PhoneLink, SantaHat, SERIF, SQUARE, TEXT, TourPhoto, useHome, WhatsAppButton } from './parts';
import '../../styles/home-mobile.css';

const FOG_FADE = 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 28%, #000 62%)';
/* Near-black with the brand's burgundy in it. */
const NIGHT = '#1B1112';
const PANEL = 'rounded-lg bg-ivory-deep/60';

const MOMENTS = [
  { src: '/images/guest-tourguide.jpg', de: 'Zuzana unterwegs', en: 'Zuzana on tour', pos: '58% 50%' },
  { src: '/images/photo-guests-mala-strana.jpeg', de: 'Blick auf die Kleinseite', en: 'View of the Lesser Town', pos: '50% 45%' },
  { src: '/images/guest-night.jpeg', de: 'Die Burg bei Nacht', en: 'The castle at night', pos: '40% 50%' },
];

export default function HomeMobile() {
  const { de, tx, tours, reviews, facts } = useHome();
  const closing = React.useRef<HTMLElement>(null);

  return (
    <div data-home-mobile className="bg-paper text-ink antialiased">
      {/* ── Hero: Prague at dusk, edge to edge ── */}
      <section data-track-section="hero" className="relative flex min-h-[100svh] items-end overflow-hidden text-ivory" style={{ background: NIGHT }}>
        <HeroPhoto
          alt={de ? 'Prag im letzten Abendlicht' : 'Prague in the last evening light'}
          portrait={LANTERN}
          landscape={SQUARE}
          sizes="125vw"
          className="absolute inset-x-0 top-0 h-[calc(100%-2px)] w-full object-cover object-[52%_0%] duo:object-[50%_40%]"
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, rgba(27,17,18,0.5) 0%, transparent 20%, transparent 38%, rgba(27,17,18,0.82) 72%, ${NIGHT} 99%)` }}
        />
        {/* Match the portrait crop exactly. Duo uses a different photograph. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%-2px)] bg-[url(/lantern-glow.svg)] bg-cover bg-[52%_0%] duo:hidden" />
        <div className="relative w-full px-6 pb-8 duo:grid duo:grid-cols-2 duo:items-end duo:gap-12 duo:pb-10">
          <h1 className={`${SERIF} text-[clamp(3rem,15vw,4rem)] leading-[0.98] min-[600px]:text-[4.6rem] duo:!text-[4.2rem]`}>
            {tx('home.m.h1')} <span className="block">{tx('home.m.h1Em')}</span>
          </h1>
          <div>
            <p className={`${TEXT} mt-5 max-w-[30rem] text-ivory/85 duo:mt-0`}>{tx('home.m.sub')}</p>
            {/* Phones: one big WhatsApp button. iPhone Duo: form + tours. */}
            <WhatsAppButton className="relative mt-7 w-full min-h-[64px] !text-[1.1875rem] min-[600px]:hidden"><SantaHat /></WhatsAppButton>
            <div className="mt-7 hidden gap-2 min-[600px]:flex">
              <Action href="/book#contact-title" tone="ivory">{tx('hero.sendEnquiry')}</Action>
              <Action href="#touren" tone="glass" className="relative">{de ? 'Touren' : 'Tours'}<SantaHat /></Action>
            </div>
          </div>
        </div>
      </section>

      {/* ── Statement ── */}
      <section className="mx-auto max-w-[46rem] px-6 py-[clamp(6rem,17vh,9rem)] text-center">
        <Reveal>
          <p className={`${SERIF} text-[1.95rem] leading-[1.16] [text-wrap:balance] min-[600px]:text-[2.75rem]`}>
            {de
              ? 'Zertifizierte Prag-Expertin seit 1986. Immer privat, für ein Publikum von einem.'
              : 'Certified Prague expert since 1986. Always private, for an audience of one.'}
          </p>
        </Reveal>
      </section>

      {/* ── Tours ── */}
      <section id="touren" data-track-section="tours" className="scroll-mt-20 px-4">
        <h2 className={`${SERIF} mb-8 text-[2.6rem] leading-[1.02] [text-wrap:balance] fold:mb-5 fold:text-[2.2rem] min-[600px]:mb-10 min-[600px]:text-[3.5rem]`}>
          {de ? 'Jede Tour beginnt mit Ihrer Neugier.' : 'Every tour begins with your curiosity.'}
        </h2>
        <div className="grid gap-x-4 gap-y-12 min-[600px]:grid-cols-2">
          {tours.map((tour) => (
            <Reveal key={tour.id} className="h-full">
              <Link href={tour.href} className="group flex h-full flex-col text-ink no-underline hover:text-ink">
                <span className="relative block">
                  <TourPhoto
                    tour={tour}
                    box="aspect-[3/2] rounded-lg fold:aspect-[16/9]"
                    sizes={`(min-width: 600px) ${Math.round(40 * Math.max(1.5, tour.photo.ratio))}vw, ${Math.round(62 * Math.max(1.5, tour.photo.ratio))}vw`}
                    className="transition-transform duration-[1200ms] ease-brand group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-md bg-paper/95 px-3 py-1 font-hanken text-base font-medium text-ink">
                    {tour.duration} · {de ? 'privat' : 'private'}
                  </span>
                </span>
                <h3 className={`${SERIF} mt-4 text-[2.1rem] leading-[1.06] fold:mt-3 fold:text-[1.9rem]`}>{tour.title}</h3>
                <p className={`${TEXT} mb-4 mt-2 text-ink-soft fold:mb-3 fold:mt-1 fold:text-[1.0625rem] fold:leading-[1.45]`}>{tour.places}</p>
                {/* Looks like the button it is; the whole card is the link. */}
                <span className="mt-auto flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-[1.5px] border-solid border-burgundy font-hanken text-[1.0625rem] font-semibold text-burgundy transition-colors duration-300 group-hover:bg-burgundy group-hover:text-white group-active:bg-burgundy group-active:text-white">
                  {de ? 'Tour ansehen' : 'View tour'}
                  <span className="material-symbols-outlined text-[20px]" aria-hidden>arrow_forward</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <SeasonNote
        className="px-6 pt-[clamp(6rem,16vh,8rem)]"
        lineClass={`${SERIF} mt-8 max-w-[34rem] text-[1.95rem] leading-[1.16] min-[600px]:text-[2.75rem]`}
        link={(href, label) => <Action href={href} tone="quiet" className="mt-7">{label}</Action>}
      />

      {/* ── Quote above the foggy bridge ── */}
      <section data-track-section="quote" className="relative mt-[clamp(6rem,16vh,8rem)] overflow-hidden text-center">
        <Reveal className="relative z-[1] mx-auto max-w-[46rem] px-6">
          <p className={`${SERIF} text-[2.35rem] leading-[1.1] [text-wrap:balance] min-[600px]:text-[3.4rem]`}>
            {de
              ? <>„Prag ist eine vielschichtige Geschichte. Lassen Sie uns diese gemeinsam lesen.“</>
              : <>“Prague is a layered story. Let us read it together.”</>}
          </p>
          <p className="mt-5 font-hanken text-[1.0625rem] text-ink-soft">Ing. Zuzana Manová</p>
        </Reveal>
        <ResponsivePicture
          src={FOG}
          alt=""
          sizes="(min-width: 760px) 100vw, 740px"
          className="pointer-events-none relative -mt-8 block h-[420px] w-full object-cover object-[50%_70%] mix-blend-multiply min-[600px]:-mt-20 min-[600px]:h-[500px]"
          style={{ maskImage: FOG_FADE, WebkitMaskImage: FOG_FADE }}
        />
      </section>

      {/* ── Zuzana ── */}
      <section data-track-section="about" className="grid gap-x-4 px-4 pt-[clamp(5rem,14vh,7rem)] duo:grid-cols-2">
        <div className="aspect-[4/5] overflow-hidden rounded-lg min-[600px]:aspect-[4/3] duo:!aspect-auto duo:sticky duo:top-[76px] duo:h-[calc(100svh-92px)]">
          <Portrait alt="Zuzana Manová" sizes="(min-width: 760px) 55vw, 122vw" className="h-full w-full origin-[38%_30%] scale-[1.18] object-cover object-[center_20%]" />
        </div>
        <div className="pt-8 duo:self-center duo:py-10 duo:pl-6 duo:pr-2">
          <h2 className={`${SERIF} text-[2.6rem] leading-[1.02] [text-wrap:balance] min-[600px]:text-[3.2rem]`}>
            {de ? 'Prag, erzählt mit Leidenschaft.' : 'Prague, told with passion.'}
          </h2>
          <p className={`${TEXT} mt-5 text-ink-soft`}>{tx('home.m.about.text')}</p>
          <p className={`${TEXT} mt-4 text-ink-soft`}>{tx('about.promise')}</p>
          <Action href="/zuzana-manova" tone="quiet" className="mt-7">{tx('home.m.about.more')}</Action>
        </div>
      </section>

      {/* ── Facts ── */}
      <section data-track-section="facts" className="grid gap-2 px-4 pt-[clamp(5rem,14vh,7rem)] min-[600px]:grid-cols-3">
        {facts.map((f) => (
          <div key={f.label} className={`${PANEL} px-5 pb-5 pt-4`}>
            <p className="font-hanken text-base text-ink">{f.label}</p>
            <p className={`${SERIF} mt-3 text-[4.1rem] leading-[1] min-[600px]:whitespace-nowrap min-[600px]:text-[2.2rem] min-[760px]:text-[2.9rem]`}>{f.value}</p>
            <p className="mt-3 font-hanken text-base text-ink-soft">{f.note}</p>
          </div>
        ))}
      </section>

      {/* ── Moments ── */}
      <section data-track-section="gallery" className="pt-[clamp(5rem,14vh,7rem)]">
        <h2 className={`${SERIF} px-4 text-[2.6rem] leading-[1.02] min-[600px]:text-[3.2rem]`}>{de ? 'Augenblicke unterwegs' : 'Moments along the way'}</h2>
        <div className="mt-7 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] min-[600px]:grid min-[600px]:grid-cols-3">
          {MOMENTS.map((m) => (
            <figure key={m.src} className="m-0 w-[78vw] shrink-0 snap-start min-[600px]:w-auto">
              <span className="block aspect-[4/5] overflow-hidden rounded-lg bg-ivory-deep">
                <ResponsivePicture src={m.src} alt={de ? m.de : m.en} sizes="(min-width: 600px) 55vw, 130vw" className="h-full w-full object-cover" style={{ objectPosition: m.pos }} />
              </span>
              <figcaption className="mt-3 font-hanken text-base text-ink-soft">{de ? m.de : m.en}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── Reviews ── */}
      <section data-track-section="reviews" className="px-4 pt-[clamp(5rem,14vh,7rem)]">
        <h2 className={`${SERIF} text-[2.6rem] leading-[1.02] min-[600px]:text-[3.2rem]`}>{de ? 'Worte meiner Gäste' : 'Words from my guests'}</h2>
        <div className="mt-7 grid gap-2 min-[600px]:grid-cols-2">
          {reviews.map((r, i) => (
            <figure key={r.who} className={`relative m-0 flex flex-col justify-between ${PANEL} p-6 transition-colors has-[a:hover]:bg-ivory-deep ${i === 0 ? 'min-[600px]:row-span-2' : ''}`}>
              <blockquote className={`m-0 border-0 p-0 not-italic ${SERIF} text-[1.65rem] leading-[1.2] tracking-[-0.02em] ${i === 0 ? 'min-[600px]:text-[2.35rem] min-[600px]:leading-[1.12]' : ''}`}>{r.quote}</blockquote>
              <figcaption className="mt-7 font-hanken text-base text-ink">
                {r.who}<span className="block text-ink-soft">{r.src}</span>
                {/* The link covers the whole card. */}
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-medium text-burgundy underline decoration-burgundy/40 underline-offset-4 after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-burgundy"
                >
                  {de ? 'Bewertungen auf' : 'Reviews on'} {r.site}
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11L11 3M4.5 3H11v6.5" /></svg>
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <Action href={BRAND.tripadvisor} tone="quiet" className="mt-4 w-full min-[600px]:w-auto">{de ? 'Alle Bewertungen auf TripAdvisor' : 'All reviews on TripAdvisor'}</Action>
      </section>

      {/* ── Closing: same scene and words as on the desktop homepage ── */}
      <section ref={closing} data-track-section="closing-cta" className="relative mt-[clamp(6rem,16vh,8rem)] flex min-h-[86svh] items-center justify-center overflow-hidden bg-burgundy-deep px-6 py-24 text-center text-ivory min-[600px]:min-h-[70svh] duo:!min-h-[100svh] duo:pb-14">
        <ResponsivePicture
          src="/images/charles-bridge-statue.jpg"
          alt=""
          sizes="(min-width: 600px) 110vw, 640px"
          className="absolute inset-0 h-full w-full object-cover object-[39%_50%] min-[600px]:object-[23%_50%] duo:!object-center"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(79,22,32,0.78), rgba(20,16,12,0.86))' }} />
        <div className="relative">
          <p className="flex items-center justify-center gap-3 whitespace-nowrap font-hanken text-base text-gold-lamp before:h-px before:w-7 before:bg-gold-lamp after:h-px after:w-7 after:bg-gold-lamp">
            {de ? 'Zertifizierte Expertin · 40 Jahre' : 'Certified Expert · 40 Years'}
          </p>
          <h2 className={`${SERIF} mx-auto mt-6 max-w-[14ch] text-[3.4rem] leading-[1] [text-wrap:balance] min-[600px]:text-[4.6rem]`}>
            {de ? <>Bereit, Prag zu <em>entdecken?</em></> : <>Ready to <em>discover</em> Prague?</>}
          </h2>
          <p className={`${TEXT} mx-auto mt-6 max-w-[32rem] text-ivory/85 [text-wrap:balance]`}>
            {de
              ? 'Begrenzte Verfügbarkeit für private Buchungen. Kontaktieren Sie Zuzana noch heute, um Ihre individuelle Reiseroute zu planen.'
              : 'Limited availability for private bookings. Contact Zuzana today to plan your personal itinerary.'}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <Action href="/book#contact-title" tone="ivory">{tx('hero.sendEnquiry')}</Action>
            <PhoneLink className="text-ivory hover:text-ivory" />
          </div>
        </div>
      </section>

      <HomeFooter />
      <EnquiryBar until={closing} />
    </div>
  );
}
