'use client';

/**
 * BewertenPage — /bewerten, the page guests reach after a tour (QR code on
 * site + link in the follow-up email). One short screen whose only job is a
 * Google review, with TripAdvisor as the secondary option.
 *
 * Design: desktop (≥ md) is ReviewDesktop, with a day and a night look; phones
 * (< md) and the Duo in both orientations open with a letter from Zuzana
 * (ReviewLetter). Both layouts render and CSS picks one; they share one state.
 *
 * POLICY: no review gating. Google forbids asking for stars first and hiding
 * the public links from unhappy guests, so both platforms are always visible
 * and private feedback is only an extra line. Do not reintroduce a star gate.
 *
 * German-only by design (direct-link, noindex). The global Header/Footer are
 * hidden for this route via `.bewerten-root` in src/index.css.
 */

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../brand';
import { ReviewLetter } from '../components/bewerten/ReviewLetter';
import { ReviewDesktop } from '../components/bewerten/ReviewDesktop';

const WHATSAPP = `https://wa.me/${BRAND.phoneRaw.replace(/[^0-9]/g, '')}`;
const MAIL = `mailto:${BRAND.email}`;
const TEL = `tel:${BRAND.phoneRaw}`;

const CHIPS: { key: string; label: string; sentence: string }[] = [
  { key: 'stories', label: 'Zuzanas Geschichten', sentence: 'Ihre Geschichten haben die Stadt für uns lebendig gemacht.' },
  { key: 'jewish', label: 'Jüdisches Viertel', sentence: 'Besonders bewegend war der Rundgang durch das Jüdische Viertel.' },
  { key: 'courts', label: 'Versteckte Höfe', sentence: 'Sie hat uns Höfe und Gassen gezeigt, die wir allein nie gefunden hätten.' },
  { key: 'know', label: 'Ihr Wissen', sentence: 'Ihr Wissen über Geschichte und Architektur ist beeindruckend.' },
  { key: 'de', label: 'Auf Deutsch', sentence: 'Die Führung auf Deutsch war angenehm und sehr gut verständlich.' },
  { key: 'family', label: 'Für Familien', sentence: 'Auch unsere Kinder waren begeistert und haben gerne zugehört.' },
];

/** Sentences always follow CHIPS order, regardless of click order. */
function buildSuggestion(selected: string[]): string {
  const picked = CHIPS.filter((c) => selected.includes(c.key)).map((c) => c.sentence);
  return ['Eine wundervolle Privatführung durch Prag mit Zuzana.', ...picked, 'Von Herzen zu empfehlen!'].join(' ');
}

// Phone + Duo layout uses the colours of the site (tailwind: burgundy, brass).
const BURGUNDY = '#6B1F2A';
const BRASS = '#A88654';

/** Five-petal ornament shared by both layouts. Without `centerFill` the
 *  center circle is outlined in the petal colour (watermark use). */
const Flower: React.FC<{
  size: number;
  stroke: string;
  strokeWidth: number;
  centerFill?: string;
  className?: string;
}> = ({ size, stroke, strokeWidth, centerFill, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    aria-hidden="true"
    className={className}
  >
    {[0, 72, 144, 216, 288].map((deg) => (
      <ellipse key={deg} cx="24" cy="13" rx="6" ry="10" transform={deg ? `rotate(${deg} 24 24)` : undefined} />
    ))}
    <circle cx="24" cy="24" r="3.5" {...(centerFill ? { fill: centerFill, stroke: centerFill } : {})} />
  </svg>
);

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bewerten-blue';

const BewertenPage: React.FC = () => {
  const [helperOpen, setHelperOpen] = React.useState(false);
  const [selectedChips, setSelectedChips] = React.useState<string[]>([]);
  const [copied, setCopied] = React.useState(false);
  const [showSticky, setShowSticky] = React.useState(false);

  const mobileCtaRef = React.useRef<HTMLAnchorElement | null>(null);
  const copiedTimer = React.useRef<number | undefined>(undefined);

  const suggestion = buildSuggestion(selectedChips);

  // Mobile sticky bar: show once the main Google button has scrolled above
  // the viewport. On desktop the mobile layout is display:none, so the
  // observed element never reports top < 0 and the bar stays hidden.
  React.useEffect(() => {
    const el = mobileCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const toggleChip = (key: string) =>
    setSelectedChips((sel) => (sel.includes(key) ? sel.filter((k) => k !== key) : [...sel, key]));

  const copySuggestion = async () => {
    try {
      await navigator.clipboard.writeText(suggestion);
    } catch {
      // Older iOS / non-secure contexts: textarea fallback, then give up silently.
      try {
        const ta = document.createElement('textarea');
        ta.value = suggestion; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      } catch { /* ignore */ }
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const copyLabel = copied ? 'Kopiert ✓' : 'Vorschlag kopieren';
  const helperIcon = helperOpen ? '−' : '+';

  const privateFeedback = (
    <>
      War etwas nicht so, wie Sie es sich gewünscht haben? Schreiben Sie mir persönlich per{' '}
      <a href={WHATSAPP} target="_blank" rel="noopener" className={`text-bewerten-blue underline ${focusRing}`}>WhatsApp</a>
      {' '}oder{' '}
      <a href={MAIL} className={`text-bewerten-blue underline ${focusRing}`}>E-Mail</a>.
    </>
  );

  return (
    <div className="bewerten-root font-hanken">
      {/* ════════════════ MOBILE (< md) — letter from Zuzana ════════════════ */}
      <div className="bg-ivory md:hidden duo:!block">
        {/* No overflow-hidden here (the design file has it): it would make this
            a scroll container and pin the sticky Google bar to it, not the viewport. */}
        <div className="relative flex min-h-screen w-full flex-col bg-ivory text-bewerten-m-ink">
          {/* 1. Letter with both review buttons */}
          <ReviewLetter ctaRef={mobileCtaRef} />

          {/* 2. Text helper + private feedback */}
          <section className="mx-auto flex w-full max-w-[480px] flex-col px-5 pb-8 pt-7 duo-tall:max-w-none duo-tall:px-8 duo:grid duo:max-w-[884px] duo:grid-cols-2 duo:items-start duo:gap-x-8 duo:px-8">
            <div className="mb-5 rounded-xl border border-bewerten-m-card-border bg-bewerten-m-card px-[18px]">
              <button
                type="button"
                onClick={() => setHelperOpen((o) => !o)}
                aria-expanded={helperOpen}
                aria-controls="bewerten-helper-m"
                className={`flex min-h-[68px] w-full cursor-pointer items-center gap-3 rounded-xl text-left text-bewerten-m-ink ${focusRing}`}
              >
                <span className="flex flex-1 flex-col gap-px">
                  <span className="text-[17px] font-semibold">Brauchen Sie Inspiration?</span>
                  <span className="text-[15px] text-bewerten-m-text">Ein Textvorschlag zum Kopieren</span>
                </span>
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-ivory-deep text-[20px] text-burgundy">{helperIcon}</span>
              </button>
              {helperOpen && (
                <div id="bewerten-helper-m" className="flex flex-col gap-[14px] pb-[18px] pt-[2px]">
                  <div className="flex flex-wrap gap-2">
                    {CHIPS.map((c) => {
                      const on = selectedChips.includes(c.key);
                      return (
                        <button
                          key={c.key}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleChip(c.key)}
                          className={`flex min-h-[44px] cursor-pointer items-center rounded-full border px-[14px] text-[16px] font-medium ${focusRing} ${
                            on
                              ? 'border-burgundy bg-burgundy text-white'
                              : 'border-bewerten-m-chip-border bg-bewerten-m-card text-bewerten-m-text'
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                  <p aria-live="polite" className="m-0 rounded-xl bg-ivory px-4 py-[14px] font-garamond text-[18px] italic leading-[1.5] text-bewerten-m-ink [text-wrap:pretty]">
                    „{suggestion}“
                  </p>
                  <button
                    type="button"
                    onClick={copySuggestion}
                    className={`flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-burgundy text-[17px] font-semibold text-burgundy ${focusRing}`}
                  >
                    {copyLabel}
                  </button>
                </div>
              )}
            </div>

            <p className="m-0 text-[16px] leading-[1.6] text-bewerten-m-text [text-wrap:pretty] [&_a]:!text-burgundy">{privateFeedback}</p>
          </section>

          {/* 3. Ornament */}
          <div aria-hidden="true" className="flex flex-col items-center gap-[10px] px-5 pb-[26px] pt-1">
            <div className="flex items-center gap-[14px]">
              <span className="h-px w-12 bg-bewerten-m-ornament" />
              <Flower size={18} stroke={BURGUNDY} strokeWidth={1.6} centerFill={BRASS} />
              <Flower size={26} stroke={BURGUNDY} strokeWidth={1.3} centerFill={BRASS} />
              <Flower size={18} stroke={BURGUNDY} strokeWidth={1.6} centerFill={BRASS} />
              <span className="h-px w-12 bg-bewerten-m-ornament" />
            </div>
            <span className="font-garamond text-[19px] italic text-bewerten-m-mute">Vielen Dank und bis bald in Prag</span>
          </div>

          {/* 4. Footer */}
          <footer className="flex flex-col items-center gap-2 border-t border-bewerten-m-rule px-5 pb-7 pt-5 text-center text-[15px] text-bewerten-m-mute">
            <span>Zuza Prague Tours · {BRAND.personName}</span>
            <span className="flex flex-wrap justify-center gap-[14px]">
              <a href={TEL} className={`text-bewerten-m-mute underline ${focusRing}`}>{BRAND.phone}</a>
              <a href={MAIL} className={`text-bewerten-m-mute underline ${focusRing}`}>E-Mail</a>
              <Link href="/privacy" className={`text-bewerten-m-mute underline ${focusRing}`}>Datenschutz</Link>
              <Link href="/terms" className={`text-bewerten-m-mute underline ${focusRing}`}>AGB</Link>
            </span>
          </footer>

          {/* 5. Sticky Google bar — only once the main button is scrolled past */}
          {showSticky && (
            <div className="sticky bottom-0 z-[5] animate-bewerten-sticky border-t border-bewerten-m-rule bg-[rgba(245,239,228,.94)] px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-[10px] backdrop-blur-[8px] motion-reduce:animate-none">
              <a
                href={BRAND.googleReview}
                target="_blank"
                rel="noopener"
                className={`flex min-h-[52px] items-center justify-center gap-[10px] rounded-[14px] bg-burgundy text-[16px] font-semibold text-white no-underline active:bg-burgundy-deep ${focusRing}`}
              >
                <span aria-hidden="true" className="tracking-[0.08em] text-bewerten-gold">★★★★★</span>
                <span>Bei Google bewerten</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* ════════════════ DESKTOP (≥ md) — felt-pen heart by day, neon heart by night ════════════════ */}
      <div className="hidden flex-col md:flex duo:!hidden">
        <ReviewDesktop
          chips={CHIPS}
          selected={selectedChips}
          onToggle={toggleChip}
          suggestion={suggestion}
          onCopy={copySuggestion}
          copyLabel={copyLabel}
          helperOpen={helperOpen}
          onToggleHelper={() => setHelperOpen((o) => !o)}
        />
      </div>
    </div>
  );
};

export default BewertenPage;
