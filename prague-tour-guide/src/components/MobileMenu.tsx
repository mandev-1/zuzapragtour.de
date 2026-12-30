'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { BRAND } from '../brand';
import { SeasonLayer } from './season/SeasonLayer';
import { ResponsivePicture } from './site/ResponsivePicture';

type Item = { href: string; label: string; active: boolean };

const RISE = 'animate-menu-rise motion-reduce:animate-none';
const BUTTON =
  'flex min-h-[56px] flex-auto items-center justify-center whitespace-nowrap rounded-lg px-4 font-hanken text-[1.0625rem] font-semibold no-underline transition-colors duration-300';

/**
 * Full-screen menu below 1024px, under the (transparent) header. Upright it is
 * one picture with the pages at the bottom, within reach of the thumb. In
 * landscape, so also on the unfolded iPhone Duo, it is an open book: photo on
 * the left page, menu on the right, nothing across the fold.
 */
export function MobileMenu({
  open,
  label,
  items,
  bookLabel,
  className = '',
  onNavigate,
}: {
  open: boolean;
  label: string;
  items: Item[];
  bookLabel: string;
  className?: string;
  onNavigate: (href: string) => void;
}) {
  const { language } = useLanguage();
  const de = language === 'de';
  const contact = React.useRef<HTMLDialogElement>(null);
  const closeContact = () => contact.current?.close();

  return (
    <nav
      id="mobile-menu"
      aria-label={label}
      className={`fixed inset-0 z-[49] animate-menu-fade overflow-y-auto overscroll-contain bg-[#1B1112] text-ivory transition-opacity duration-300 motion-reduce:animate-none motion-reduce:transition-none lg:hidden ${
        open ? '' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="relative flex min-h-full flex-col justify-end min-[760px]:landscape:pl-[50%]">
        <div className="absolute inset-x-0 top-0 h-[78%] min-[760px]:landscape:h-full min-[760px]:landscape:w-1/2">
          {/* Wide screens zoom in a little, to leave out the graffiti at the right edge. */}
          <div className="h-full overflow-hidden">
            <ResponsivePicture
              src="/images/blog-night-prague-min.jpg"
              alt=""
              sizes="(min-width: 760px) and (orientation: landscape) 65vw, 130vw"
              className="h-full w-full object-cover object-[40%_42%] min-[600px]:origin-left min-[600px]:scale-[1.15]"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          {/* Upright the photo sinks into the night; as a book page it only darkens behind the logo. */}
          <div className="absolute inset-x-0 -bottom-px top-0 bg-[linear-gradient(to_bottom,rgba(27,17,18,0.62)_0%,rgba(27,17,18,0.12)_24%,rgba(27,17,18,0.2)_44%,rgba(27,17,18,0.84)_74%,#1B1112_100%)] min-[760px]:landscape:bg-[linear-gradient(to_bottom,rgba(27,17,18,0.62)_0%,transparent_32%)]" />
        </div>

        <SeasonLayer className="absolute inset-0 h-full w-full" />

        <div className={`relative pb-[calc(24px+env(safe-area-inset-bottom))] pt-24 min-[760px]:landscape:pb-[clamp(20px,6svh,40px)] min-[760px]:landscape:pl-10 min-[760px]:landscape:pt-20 ${className}`}>
          <ul className="m-0 list-none p-0">
            {items.map((item, i) => (
              <li key={item.href} className={RISE} style={{ animationDelay: `${80 + i * 55}ms` }}>
                <Link
                  href={item.href}
                  onClick={() => onNavigate(item.href)}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center font-news text-[clamp(2.4rem,min(15vw,8.4svh),5.25rem)] font-light leading-[1.14] tracking-[-0.032em] text-ivory hover:text-ivory min-[760px]:landscape:text-[clamp(2.4rem,min(7.6vw,11svh),5.25rem)] min-[760px]:landscape:leading-[1.14] no-underline ${item.active ? 'italic' : ''}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className={`mt-[clamp(1.25rem,4svh,2.5rem)] flex flex-wrap gap-2 ${RISE}`} style={{ animationDelay: `${80 + items.length * 55}ms` }}>
            <Link href="/book#contact-title" onClick={() => onNavigate('/book#contact-title')} className={`${BUTTON} bg-ivory text-ink hover:bg-white hover:text-ink`}>
              {bookLabel}
            </Link>
            <button type="button" aria-haspopup="dialog" onClick={() => contact.current?.showModal()} className={`${BUTTON} bg-ivory/10 text-ivory backdrop-blur-[10px] hover:bg-ivory/20 hover:text-ivory`}>
              {BRAND.phone}
            </button>
          </div>
        </div>
      </div>
      <dialog
        ref={contact}
        aria-labelledby="contact-choice"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-paper p-0 text-center text-ink backdrop:bg-black/60"
        onKeyDown={(event) => { if (event.key === 'Escape') event.stopPropagation(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closeContact(); }}
      >
        <div className="px-5 pb-3 pt-7 font-hanken">
          <h2 id="contact-choice" className="font-news text-[2rem] leading-tight">
            {de ? 'Anruf oder WhatsApp?' : 'Call or WhatsApp?'}
          </h2>
          <p className="mb-6 mt-2 text-ink-soft">{BRAND.phone}</p>
          <div className="grid gap-2">
            <a href={`tel:${BRAND.phoneRaw}`} onClick={closeContact} className={`${BUTTON} bg-burgundy text-ivory hover:text-white`}>
              {de ? 'Anrufen' : 'Call'}
            </a>
            <a href={`https://wa.me/${BRAND.phoneRaw.replace(/\D/g, '')}`} onClick={closeContact} className={`${BUTTON} border border-burgundy text-burgundy`}>
              WhatsApp
            </a>
            <button type="button" onClick={closeContact} className="min-h-12 text-ink-soft">
              {de ? 'Abbrechen' : 'Cancel'}
            </button>
          </div>
        </div>
      </dialog>
    </nav>
  );
}
