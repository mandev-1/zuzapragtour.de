'use client';

/**
 * MobileClosing — closing Charles Bridge CTA on phones and the iPhone Duo
 * with a gentle, demure Lenis scroll checkpoint: the scene pauses briefly
 * edge-to-edge while a soft lantern glow drifts across the burgundy dusk, the
 * bridge photo subtly settles in depth, the eyebrow hairlines draw outward,
 * and a faint light sheen glides across the enquiry button.
 */

import React from 'react';
import { ResponsivePicture } from '../site/ResponsivePicture';
import { Action, PhoneLink, SERIF, TEXT } from './parts';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const MobileClosing = React.forwardRef<HTMLElement, { de: boolean; ctaLabel: string }>(
  function MobileClosing({ de, ctaLabel }, ref) {
    const localRef = React.useRef<HTMLElement | null>(null);
    const pinRef = React.useRef<HTMLDivElement>(null);

    const setRefs = React.useCallback(
      (node: HTMLElement | null) => {
        localRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    React.useEffect(() => {
      const sectionEl = localRef.current;
      const pinEl = pinRef.current;
      if (!sectionEl || !pinEl) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const written: Record<string, string> = {};
      const write = (name: string, value: number) => {
        const text = value.toFixed(4);
        if (written[name] !== text) {
          sectionEl.style.setProperty(name, (written[name] = text));
        }
      };

      let enter = 1;
      let progress = 1;
      let started = false;
      let raf = 0;
      let before = 0;

      const resetSettled = () => {
        write('--mc-in', 1);
        write('--mc-p', 1);
        write('--mc-bloom', 0);
        write('--mc-sheen', 0);
      };

      const tick = (now: number) => {
        raf = 0;
        const box = sectionEl.getBoundingClientRect();
        const pinH = pinEl.offsetHeight;
        if (!box.height || !pinH) return;

        const runway = Math.max(0, box.height - pinH);
        if (reduced.matches || runway <= 2) {
          resetSettled();
          before = 0;
          return;
        }

        const dt = before ? clamp(now - before, 1, 64) : 16;
        before = now;

        const vh = window.innerHeight;
        const targetTop = 76;
        const enterStart = vh * 0.92;
        const goalIn = smooth(clamp((enterStart - box.top) / Math.max(120, enterStart - targetTop), 0, 1));
        const goalP = clamp((targetTop - box.top) / runway, 0, 1);

        const step = !started ? 1 : 1 - Math.exp(-dt / 120);
        started = true;

        let busy = false;
        const follow = (from: number, to: number) => {
          if (Math.abs(to - from) < 0.0015) return to;
          busy = true;
          return from + (to - from) * step;
        };

        enter = follow(enter, goalIn);
        progress = follow(progress, goalP);

        const bloom = Math.sin(progress * Math.PI);
        const sheen = smooth(clamp((progress - 0.18) / 0.56, 0, 1));

        write('--mc-in', enter);
        write('--mc-p', progress);
        write('--mc-bloom', bloom);
        write('--mc-sheen', sheen);

        if (busy) wake();
        else before = 0;
      };

      const wake = () => {
        if (!raf) raf = requestAnimationFrame(tick);
      };

      wake();
      window.addEventListener('scroll', wake, { passive: true });
      window.addEventListener('resize', wake);
      reduced.addEventListener?.('change', wake);
      return () => {
        window.removeEventListener('scroll', wake);
        window.removeEventListener('resize', wake);
        reduced.removeEventListener?.('change', wake);
        cancelAnimationFrame(raf);
      };
    }, []);

    return (
      <section
        ref={setRefs}
        data-track-section="closing-cta"
        className="m-closing relative mt-[clamp(5rem,14vh,7rem)] bg-paper text-center text-ivory"
      >
        <div
          ref={pinRef}
          className="m-closing-pin relative mx-auto flex aspect-square w-full flex-col items-center justify-center overflow-hidden bg-burgundy-deep px-5 py-7 min-[600px]:aspect-[16/10] min-[600px]:max-h-[520px] min-[600px]:px-10 min-[600px]:py-12"
        >
          <ResponsivePicture
            src="/images/charles-bridge-statue.jpg"
            alt=""
            sizes="(min-width: 600px) 100vw, 480px"
            className="m-closing-photo absolute inset-0 h-full w-full object-cover object-[42%_48%] min-[600px]:object-[35%_50%]"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(rgba(79,22,32,0.74), rgba(20,16,12,0.82))' }}
          />
          <div aria-hidden className="m-closing-light" />
          <div className="m-closing-copy relative w-full">
            <p className="m-closing-kicker flex items-center justify-center gap-2.5 whitespace-nowrap font-hanken text-[0.9375rem] text-gold-lamp before:h-px before:w-5 before:bg-gold-lamp after:h-px after:w-5 after:bg-gold-lamp min-[600px]:text-base min-[600px]:before:w-7 min-[600px]:after:w-7">
              {de ? 'Zertifizierte Expertin · 40 Jahre' : 'Certified Expert · 40 Years'}
            </p>
            <h2 className={`${SERIF} mx-auto mt-3 max-w-[14ch] text-[2.35rem] leading-[1.02] [text-wrap:balance] min-[600px]:mt-5 min-[600px]:text-[3.6rem]`}>
              {de ? <>Bereit, Prag zu <em>entdecken?</em></> : <>Ready to <em>discover</em> Prague?</>}
            </h2>
            <p className={`${TEXT} mx-auto mt-3 max-w-[30rem] !text-base !leading-[1.42] text-ivory/85 [text-wrap:balance] min-[600px]:mt-5 min-[600px]:!text-[1.125rem] min-[600px]:!leading-[1.55]`}>
              {de
                ? 'Begrenzte Verfügbarkeit für private Buchungen. Kontaktieren Sie Zuzana noch heute, um Ihre individuelle Reiseroute zu planen.'
                : 'Limited availability for private bookings. Contact Zuzana today to plan your personal itinerary.'}
            </p>
            <div className="mt-4 flex flex-col items-center justify-center gap-y-1.5 min-[600px]:mt-7 min-[600px]:flex-row min-[600px]:gap-x-7">
              <Action href="/book#contact-title" tone="ivory" className="m-closing-cta !min-h-[48px] !px-5 min-[600px]:!min-h-[56px] min-[600px]:!px-6">{ctaLabel}</Action>
              <PhoneLink className="!text-[1.45rem] text-ivory hover:text-ivory min-[600px]:!text-[1.75rem]" />
            </div>
          </div>
        </div>
      </section>
    );
  },
);

export default MobileClosing;
