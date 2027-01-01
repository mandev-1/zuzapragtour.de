'use client';

/**
 * Side column of an article (from 1200px): recommended tour and contact. In the
 * weeks around Christmas (`christmasMarket` in src/plan/plan.ts) Zuzana invites
 * readers to the market above them, all in one panel. Smaller screens get the
 * same note inside the article (InlineMarketNote).
 */
import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { usePlan } from '../../plan';
import { MarketNote } from './MarketNote';

const TEXT = {
  de: {
    label: 'Private Tour und Kontakt',
    tourAlt: 'Dächer der Prager Altstadt mit der Teynkirche',
    tourTitle: 'Empfohlene Tour: Individuelle Privattour',
    tourText: 'Altstadt, Burg und versteckte Winkel, nur mit Ihrer Gruppe und in Ihrem Tempo.',
    tourButton: 'Tour anfragen',
    contactTitle: 'Bleiben Sie in Kontakt',
    contactText: 'Stellen Sie eine Frage oder nennen Sie Ihr Reisedatum. Ich melde mich bei Ihnen.',
    contactButton: 'Kontakt aufnehmen',
  },
  en: {
    label: 'Private tour and contact',
    tourAlt: 'Roofs of Prague’s Old Town with the Týn Church',
    tourTitle: 'Recommended: Custom Private Tour',
    tourText: 'Old Town, the Castle and hidden corners, just your group, at your own pace.',
    tourButton: 'Request a tour',
    contactTitle: 'Stay in touch',
    contactText: 'Ask a question or tell me your travel dates. I will get back to you.',
    contactButton: 'Get in touch',
  },
};

export default function ArticleSide() {
  const { t, language } = useLanguage();
  const x = TEXT[language === 'de' ? 'de' : 'en'];
  const market = usePlan('christmasMarket');

  // A column taller than the window sticks by its lower end, so every card can be reached.
  const column = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = column.current;
    if (!el) return;
    const observer = new ResizeObserver(() => el.style.setProperty('--side-h', `${el.offsetHeight}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const bookHref = `/book?tour=${encodeURIComponent(t('tour.custom.title'))}#contact-title`;

  return (
    <aside className="journal-side" aria-label={x.label} data-track-section="article-side">
      <div ref={column} className={`journal-side__sticky${market ? ' journal-market' : ''}`}>
        {market && <MarketNote phase={market} />}
        <section className="journal-side__card">
          <img src="/images/tour-altstadt-daecher.webp" alt={x.tourAlt} width={720} height={450} loading="lazy" />
          <h2>{x.tourTitle}</h2>
          <p>{x.tourText}</p>
          <Link href={bookHref} className="journal-side__btn">{x.tourButton}</Link>
        </section>
        <section className="journal-side__card journal-side__card--contact">
          <h2>{x.contactTitle}</h2>
          <p>{x.contactText}</p>
          <Link href="/contact#contact-title" className="journal-side__btn">{x.contactButton}</Link>
        </section>
      </div>
    </aside>
  );
}
