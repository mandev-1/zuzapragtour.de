'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { applyTrackingLink, clearStatistics, CONSENT_CHANGED, decision, type Decision, remember, SETTINGS } from '../utils/consent';
import { forgetVisit } from '../utils/analytics';
import AbToursTracker from './AbToursTracker';
import AnalyticsTracker from './AnalyticsTracker';

export function CookieSettings({ className = '' }: { className?: string }) {
  const { language } = useLanguage();
  return (
    <button type="button" data-no-track className={className} onClick={() => window.dispatchEvent(new Event(SETTINGS))}>
      {language === 'de' ? 'Cookie-Einstellungen' : 'Cookie settings'}
    </button>
  );
}

export function LegalLinks() {
  const { language } = useLanguage();
  const de = language === 'de';
  return (
    <nav data-no-track aria-label={de ? 'Rechtliches' : 'Legal'} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[0.9375rem]">
      <Link href="/privacy" className="py-2 !text-inherit hover:underline">{de ? 'Datenschutz' : 'Privacy'}</Link>
      <Link href="/impressum" className="py-2 !text-inherit hover:underline">{de ? 'Impressum' : 'Legal notice'}</Link>
      <Link href="/terms" className="py-2 !text-inherit hover:underline">{de ? 'AGB' : 'Terms'}</Link>
      <CookieSettings className="py-2 hover:underline" />
    </nav>
  );
}

export default function PrivacyControls() {
  const { language } = useLanguage();
  const de = language === 'de';
  const path = usePathname();
  const [choice, setChoice] = React.useState<Decision | null>();
  const [editing, setEditing] = React.useState(false);
  const panel = React.useRef<HTMLElement>(null);
  const trigger = React.useRef<HTMLElement | null>(null);
  const legal = ['/privacy', '/terms', '/impressum'].includes(path);
  const show = editing || (!legal && choice === null);

  React.useEffect(() => {
    applyTrackingLink();
    const refresh = () => {
      const current = decision();
      if (current !== 'yes') {
        clearStatistics();
        forgetVisit();
      }
      setChoice(current);
    };
    refresh();
    const open = () => {
      trigger.current = document.activeElement as HTMLElement;
      setEditing(true);
    };
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(CONSENT_CHANGED) : null;
    // Notify the tour picker as well as our own React state.
    if (channel) channel.onmessage = () => window.dispatchEvent(new Event(CONSENT_CHANGED));
    window.addEventListener(CONSENT_CHANGED, refresh);
    window.addEventListener(SETTINGS, open);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      channel?.close();
      window.removeEventListener(CONSENT_CHANGED, refresh);
      window.removeEventListener(SETTINGS, open);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  React.useEffect(() => { setEditing(false); }, [path]);
  React.useEffect(() => { if (editing) panel.current?.focus({ preventScroll: true }); }, [editing]);

  const choose = (value: Decision) => {
    remember(value);
    // Browsers that refuse cookies still work and never emit analytics.
    if (!decision()) setChoice('no');
    if (editing) trigger.current?.focus({ preventScroll: true });
    setEditing(false);
  };
  const dismiss = () => {
    if (!choice) choose('no');
    else {
      setEditing(false);
      trigger.current?.focus({ preventScroll: true });
    }
  };

  const action = 'min-h-[46px] rounded-md bg-burgundy px-2 text-[1rem] font-semibold text-white transition-colors hover:bg-burgundy-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';
  return (
    <>
      {choice === 'yes' && <><AbToursTracker /><AnalyticsTracker /></>}
      {show && (
        <aside ref={panel} tabIndex={-1} data-no-track data-lenis-prevent aria-labelledby="cookie-heading"
          onKeyDown={e => { if (e.key === 'Escape') dismiss(); }}
          className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[100] mx-auto max-h-[85svh] max-w-[934px] overflow-auto overscroll-contain rounded-xl border border-rule bg-paper px-5 py-4 font-hanken text-ink shadow-[0_8px_44px_rgba(27,17,18,0.28)] outline-none min-[800px]:bottom-6 min-[800px]:flex min-[800px]:items-center min-[800px]:gap-7 min-[800px]:p-6 min-[800px]:pr-12">
          <div className="flex-1">
            <h2 id="cookie-heading" className="m-0 flex items-center gap-2 pr-6 font-news text-[1.65rem] font-normal leading-tight tracking-tight text-burgundy">
              <svg aria-hidden="true" width="21" height="28" viewBox="0 0 24 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
                <path d="M12 2v3M2 10l10-6 10 6zM12 24v6m-4 0h8"/>
                <path fill="#ffdb83" d="M3 10h18l-3 14H6z"/><path d="M12 10v14"/>
              </svg>
              {de ? 'Cookies & Statistik' : 'Cookies & statistics'}
            </h2>
            <p className="mt-1 text-[0.98rem] leading-[1.4] text-ink-soft">
              {de
                ? 'Darf ich mit Cookies und Browserspeicher Seitenaufrufe und Klicks auswerten und zwei Tourenansichten vergleichen? Die Website funktioniert auch ohne Statistik.'
                : 'May I use cookies and browser storage to measure page views and clicks and compare two tour layouts? The site works without statistics too.'}
            </p>
            {editing && <p className="mt-2 font-semibold">{choice === 'yes' ? (de ? 'Statistik ist aktiv.' : 'Statistics are on.') : (de ? 'Statistik ist aus.' : 'Statistics are off.')}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 text-[0.93rem] text-burgundy">
              <Link href="/privacy" className="underline underline-offset-2">{de ? 'Datenschutz' : 'Privacy'}</Link>
              <Link href="/impressum" className="underline underline-offset-2">{de ? 'Impressum' : 'Legal notice'}</Link>
              <span className="text-ink-soft">{de ? 'Jederzeit änderbar' : 'Change anytime'}</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 min-[800px]:mt-0 min-[800px]:w-[270px]">
            <button type="button" className={action} onClick={() => choose('no')}>{de ? 'Ablehnen' : 'Decline'}</button>
            <button type="button" className={action} onClick={() => choose('yes')}>{de ? 'Zustimmen' : 'Accept'}</button>
          </div>
          <button type="button" aria-label={de ? 'Schließen' : 'Close'} onClick={dismiss} className="absolute right-1 top-1 grid size-11 place-items-center text-ink-soft hover:text-burgundy">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m5 5 10 10M5 15 15 5"/></svg>
          </button>
        </aside>
      )}
    </>
  );
}
