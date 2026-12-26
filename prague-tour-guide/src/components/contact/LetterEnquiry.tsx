'use client';

/**
 * The enquiry on the upright iPhone Duo (`duo-tall:`, 626×890) and the front
 * display of the Galaxy Z Fold (`fold:`, 416×657): a letter to Zuzana with gaps
 * to fill in, all on one screen including the button. It sends the same fields as
 * the form in Contact.tsx, which is hidden there; the phone number is not asked.
 */

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../../brand';
import { useLanguage } from '../../context/LanguageContext';
import { Stars } from '../site/SiteUI';
import { Portrait } from '../site/Portrait';

type Props = {
  formName: string;
  data: { name: string; email: string; tour: string; date: string; message: string };
  options: { key: string; title: string; short: string }[];
  submitting: boolean;
  error: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onTour: (title: string) => void;
  onSubmit: (e: React.FormEvent) => void;
};

const GAP =
  'box-border h-[48px] fold:h-[44px] rounded-none border-0 border-b-2 border-brass bg-white/70 px-2 font-sans text-[1.125rem] fold:text-[1.0625rem] text-ink outline-none placeholder:text-stone-500 focus:border-burgundy focus:bg-white fold:bg-ivory-deep/45 fold:focus:bg-white';
const LINE = 'flex items-center gap-3 whitespace-nowrap fold:flex-wrap fold:gap-x-2 fold:gap-y-1';

export default function LetterEnquiry({ formName, data, options, submitting, error, onChange, onTour, onSubmit }: Props) {
  const { language } = useLanguage();
  const de = language !== 'en';

  return (
    <form
      name={formName}
      data-netlify="true"
      netlify-honeypot="bot-field"
      onSubmit={onSubmit}
      data-track-section="form"
      className="enquiry-form relative z-[31] hidden min-h-[calc(100svh-65px)] bg-ivory-deep p-6 duo-tall:flex fold:flex fold:p-2"
    >
      <input type="hidden" name="form-name" value={formName} />
      <input type="hidden" name="tour" value={data.tour} />
      <p className="hidden"><label>Don&apos;t fill this out: <input name="bot-field" /></label></p>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 fold:gap-2.5 bg-[#FFFDF9] px-9 py-7 fold:px-4 fold:py-3 shadow-[0_2px_4px_rgba(58,51,44,0.06),0_18px_44px_rgba(58,51,44,0.13)]">
        <div className="flex items-start justify-between gap-6 fold:items-center fold:gap-3">
          <div>
            <h1 className="m-0 font-display text-[2.3rem] fold:text-[1.85rem] font-normal leading-[1.06] tracking-[-0.015em] text-ink">
              {de ? 'Schreiben Sie' : 'Write to'} <em className="font-italic italic text-burgundy">Zuzana</em>
            </h1>
            <p className="mb-2 mt-2 font-sans text-base text-ink-soft fold:hidden">{de ? 'Füllen Sie einfach die Lücken aus.' : 'Just fill in the gaps.'}</p>
            <p className="m-0 hidden font-sans text-base leading-[1.5] text-ink-soft fold:block">{de ? 'Nur Name und E-Mail sind nötig.' : 'Only name and e-mail needed.'}</p>
            <span className="flex items-center gap-2 whitespace-nowrap font-sans text-base text-ink-soft">
              <Stars size={16} />{de ? '4,9 von 5 auf TripAdvisor' : '4.9 of 5 on TripAdvisor'}
            </span>
          </div>
          <Portrait alt="Zuzana Manová" sizes="200px" className="h-[132px] w-[108px] fold:h-[76px] fold:w-[62px] fold:border-[3px] shrink-0 border-[5px] border-white object-cover shadow-[0_4px_14px_rgba(58,51,44,0.22)] [object-position:46%_30%]" />
        </div>

        <div className="grid grid-cols-1 gap-3.5 fold:gap-2 border-t border-rule pt-5 fold:pt-2.5 font-body text-[1.25rem] fold:text-[1.125rem] leading-[1.4] text-ink">
          <p className="m-0">{de ? 'Guten Tag Frau Manová,' : 'Dear Ms Manová,'}</p>
          <label className={LINE}>
            {de ? 'mein Name ist' : 'my name is'}
            <input name="name" type="text" required autoComplete="name" autoCapitalize="words" enterKeyHint="next" value={data.name} onChange={onChange} placeholder={de ? 'Vor- und Nachname *' : 'First and last name *'} className={`${GAP} min-w-0 flex-1 fold:min-w-[176px]`} />
          </label>
          <label className={LINE}>
            {de ? 'Mich interessiert' : 'I’m interested in'}
            <select value={data.tour} onChange={(e) => onTour(e.target.value)} className={`${GAP} min-w-0 flex-1 fold:min-w-[176px] cursor-pointer text-ellipsis fold:!px-1 fold:!text-[0.9375rem] ${data.tour ? '' : '!text-stone-500'}`}>
              <option value="">{de ? 'Tour auswählen' : 'Choose a tour'}</option>
              {options.map((o) => (
                <option key={o.key} value={o.title}>{o.key === 'unentschlossen' && de ? 'Ihre Empfehlung (noch unentschlossen)' : o.short}</option>
              ))}
            </select>
          </label>
          <label className={LINE}>
            {de ? 'Nach Prag reise ich' : 'I’ll be in Prague'}
            <input name="date" type="text" value={data.date} onChange={onChange} placeholder={de ? 'z. B. Mitte Mai, zu zweit' : 'e.g. mid-May, two of us'} className={`${GAP} min-w-0 flex-1 fold:min-w-[176px]`} />
          </label>
          <label className="block">
            {de ? 'Besonders wichtig ist mir:' : 'What matters most to me:'}
            <textarea name="message" value={data.message} onChange={onChange} placeholder={de ? 'Freiwillig, zum Beispiel: ruhiges Tempo, Kafka, gutes Café' : 'Optional, for example: easy pace, Kafka, a good café'} className={`${GAP} mt-1 !h-[82px] fold:mt-0.5 fold:block fold:!h-[60px] fold:py-1 w-full resize-none py-2 leading-[1.4]`} />
          </label>
          <label className={LINE}>
            <span className="fold:hidden">{de ? 'Bitte antworten Sie an' : 'Please reply to'}</span>
            <span className="hidden fold:inline">{de ? 'Antwort bitte an' : 'Please reply to'}</span>
            <input name="email" type="email" required autoComplete="email" enterKeyHint="send" value={data.email} onChange={onChange} placeholder={de ? 'ihre@email.de *' : 'you@email.com *'} className={`${GAP} min-w-0 flex-1 fold:min-w-[176px]`} />
          </label>
        </div>

        <div className="grid gap-3">
          {error && (
            <p className="m-0 rounded-md bg-burgundy/5 px-4 py-2.5 text-center font-sans text-base text-burgundy-deep">
              {de ? 'Das Senden hat nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie an.' : 'Sending failed. Please try again or call.'}
            </p>
          )}
          <button type="submit" disabled={submitting} className="flex min-h-[58px] fold:min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border-0 bg-burgundy px-4 font-sans text-[1.125rem] font-semibold text-white transition-colors hover:bg-burgundy-deep disabled:opacity-60">
            {submitting ? (de ? 'Wird gesendet …' : 'Sending …') : de ? 'Unverbindlich anfragen' : 'Send free enquiry'}
            <span className="material-symbols-outlined text-[20px]" aria-hidden>arrow_forward</span>
          </button>
          <p className="m-0 -mt-1 hidden text-center font-sans text-[0.9375rem] font-semibold text-ink fold:block">
            {de ? 'Kostenlos. Antwort in der Regel unter 24 Stunden.' : 'Free. Usually a reply within 24 hours.'}
          </p>
          <div className="flex items-center justify-between gap-6 fold:-mt-2 fold:gap-3">
            <p className="m-0 font-sans text-[0.9375rem] leading-[1.45] text-ink-soft">
              <span className="fold:hidden">{de ? 'Kostenlos und unverbindlich. Ihre Angaben nutze ich nur für meine Antwort. ' : 'Free, no obligation. I use your details only to reply. '}</span>
              <span className="hidden fold:inline">{de ? 'Angaben nur für meine Antwort. ' : 'Details used only to reply. '}</span>
              <Link href="/privacy" className="text-ink underline underline-offset-2">{de ? 'Datenschutz' : 'Privacy'}</Link>
            </p>
            <a href={`tel:${BRAND.phoneRaw}`} className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap font-sans text-[1.0625rem] font-semibold text-burgundy no-underline">
              <span className="material-symbols-outlined text-[20px]" aria-hidden>call</span>{BRAND.phone}
            </a>
          </div>
        </div>
      </div>
    </form>
  );
}
