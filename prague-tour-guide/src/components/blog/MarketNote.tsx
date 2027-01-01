'use client';

/** Zuzana's invitation to the Christmas market, while `christmasMarket` in src/plan/plan.ts runs. */
import React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { usePlan, type PhaseOf } from '../../plan';
import { ResponsivePicture } from '../site/ResponsivePicture';
import '../../styles/journal-market.css';

const TEXT = {
  de: {
    zuzanaAlt: 'Zuzana Manová lächelt und lädt mit offener Hand ein',
    marketAlt: 'Weihnachtsmarkt am Altstädter Ring vor der Teynkirche',
    hello: 'Guten Tag, ich bin Zuzana.',
    invite: {
      soon: 'Im Advent öffnet der Weihnachtsmarkt am Altstädter Ring. Kommen Sie, ich zeige ihn Ihnen!',
      open: 'Der Weihnachtsmarkt am Altstädter Ring ist bis 6.\u00a0Januar da. Kommen Sie, ich zeige ihn Ihnen!',
      last: 'Der Weihnachtsmarkt am Altstädter Ring ist noch bis 6.\u00a0Januar da. Kommen Sie, ich zeige ihn Ihnen!',
    },
    sign: 'Ihre Zuzana',
    write: 'Schreiben Sie mir',
  },
  en: {
    zuzanaAlt: 'Zuzana Manová smiling, with an inviting gesture',
    marketAlt: 'Christmas market on Old Town Square in front of the Týn Church',
    hello: 'Hello, I’m Zuzana.',
    invite: {
      soon: 'The Christmas market on Old Town Square opens in Advent. Come, and I will show you around!',
      open: 'The Christmas market on Old Town Square is here until 6\u00a0January. Come, and I will show you around!',
      last: 'The Christmas market on Old Town Square is still here until 6\u00a0January. Come, and I will show you around!',
    },
    sign: 'Yours, Zuzana',
    write: 'Write to me',
  },
};

export function MarketNote({ phase }: { phase: PhaseOf<'christmasMarket'> }) {
  const { t, language } = useLanguage();
  const x = TEXT[language === 'de' ? 'de' : 'en'];
  return (
    <section className="journal-market__note">
      <img src="/images/zuzana-manova-einladung.webp" alt={x.zuzanaAlt} width={500} height={315} loading="lazy" />
      <div>
        <h2>{x.hello}</h2>
        <p>{x.invite[phase === 'early' ? 'soon' : phase]}</p>
        <p className="journal-market__sign">{x.sign}</p>
        <ResponsivePicture src="/images/prague-weihnachtsmarkt-januar-ai.jpg" alt={x.marketAlt} sizes="(min-width: 1200px) 280px, (min-width: 640px) 420px, 90vw" />
        <Link href={`/book?tour=${encodeURIComponent(t('tour.custom.title'))}#contact-title`} className="journal-side__btn">{x.write}</Link>
      </div>
    </section>
  );
}

/** The block of the article to put the note before: a chapter start about a quarter into the text. */
function findPlace(body: HTMLElement): Element | null {
  let flow: Element = body;
  while (flow.children.length === 1 && flow.firstElementChild!.children.length) flow = flow.firstElementChild!;
  const { top, height } = flow.getBoundingClientRect();
  let best: Element | null = null;
  let lowest = Infinity;
  for (const block of Array.from(flow.children).slice(1)) {
    const before = block.previousElementSibling!;
    // Never between a heading and its text, nor next to another offer.
    const heading = before.matches('h2, h3, h4') || (before.querySelector('h2, h3, h4') && !before.querySelector('p, li'));
    if (heading || [before, block].some((el) => el.matches('[class*="cta"]'))) continue;
    const chapter = block.matches('h2, section') || block.firstElementChild?.matches('h2');
    const score = Math.abs((block.getBoundingClientRect().top - top) / height - 0.25) + (chapter ? 0 : 0.1);
    if (score < lowest) [best, lowest] = [block, score];
  }
  return best;
}

/** The note inside the article text, for screens without the side column (below 1200px). */
export function InlineMarketNote({ body, html }: { body: React.RefObject<HTMLElement | null>; html: string }) {
  const phase = usePlan('christmasMarket');
  const [slot, setSlot] = React.useState<HTMLElement | null>(null);
  const on = phase !== null;
  React.useEffect(() => {
    const place = on && body.current && findPlace(body.current);
    if (!place) return;
    const el = document.createElement('aside');
    el.className = 'journal-market-inline';
    el.dataset.trackSection = 'article-market';
    place.before(el);
    setSlot(el);
    return () => { el.remove(); setSlot(null); };
  }, [on, body, html]);
  return slot && phase ? createPortal(<MarketNote phase={phase} />, slot) : null;
}
