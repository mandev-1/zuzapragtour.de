'use client';

import React from 'react';
import Link from 'next/link';
import HomeHeroPicture from './HomeHeroPicture';
import { usePlan } from '../plan';
import { AVATAR_SRC } from './site/Portrait';
import './christmas-hero.css';

export default function ChristmasHero({ de, mobile }: { de: boolean; mobile?: boolean }) {
  const [choice, select] = React.useState(0);
  const phase = usePlan('christmasMarket');
  const market = phase === 'early' ? null : phase; // guests of September and October come before the market

  const options = de ? [
    ['1 Tag · 6 Std.', `Ich führe Sie durch die Prager Altstadt, zeige Ihnen ${market ? 'meinen liebsten Weihnachtsmarkt' : 'meine liebsten Plätze'} und reserviere einen Tisch fürs Abendessen.`],
    ['2–3 Tage', `Wir erkunden die Prager Burg und die Altstadt an getrennten Tagen. Dazwischen bleibt Zeit für Kaffeehäuser${market ? ' und Weihnachtsmärkte' : ''}.`],
    ['Noch offen', `Was möchten Sie ${market === 'soon' || market === 'open' ? 'im Advent ' : ''}in Prag erleben? Ich schlage Ihnen eine Route vor und sage Ihnen, wie viel Zeit Sie dafür brauchen.`],
  ] : [
    ['1 day · 6 hrs', `I’ll guide you through Prague’s Old Town, show you my favourite ${market ? 'Christmas market' : 'places'} and reserve a table for dinner.`],
    ['2–3 days', `We’ll explore Prague Castle and the Old Town on separate days, with time for coffee houses${market ? ' and Christmas markets' : ''}.`],
    ['Undecided', `What would you like to experience in Prague${market === 'soon' || market === 'open' ? ' this Christmas' : ''}? I’ll suggest a route and let you know how much time to allow.`],
  ];

  return (
    <section id={mobile ? undefined : "top"} data-track-section="hero" className="advent">
      <div aria-hidden="true" className="advent-photo">
        <HomeHeroPicture alt="" />
      </div>
      <div className="advent-content">
        <div>
          <p className="advent-over">{de ? 'Für Gruppen, Paare & Firmen' : 'For groups, couples & teams'}</p>
          <h1>
            {de ? 'Ihr ganzer' : 'Your day'}{' '}
            <span>{de ? 'Prag-Tag' : 'in Prague'}</span>
            <em className="block">{de ? 'aus einer Hand.' : 'all taken care of.'}</em>
          </h1>
        </div>
        <div className="advent-plan">
          <div role="group" aria-label={de ? 'Dauer des Aufenthalts' : 'Length of stay'}>
            {options.map(([label], i) => <button key={label} type="button" aria-pressed={choice === i} onClick={() => select(i)}>{label}</button>)}
          </div>
          <p aria-live="polite">{options[choice][1]}</p>
          <div className="flex items-center gap-6">
            <Link href="/book#contact-title">{de ? 'Programm anfragen' : 'Request a programme'} <span aria-hidden>→</span></Link>
            <a href={mobile ? '#touren' : '#tours'}>{de ? 'Touren ansehen' : 'Explore tours'}</a>
          </div>
          <small className="flex items-center gap-3">
            <span className="h-8 w-8 overflow-hidden rounded-full"><img src={AVATAR_SRC} alt="" className="h-full w-full scale-[1.8] object-cover" /></span>
            {de ? 'Unverbindlich · direkt bei Zuzana Manová' : 'No obligation · directly with Zuzana Manová'}
          </small>
        </div>
      </div>
      <div className="advent-stats">
        <span><b>{de ? 'Führungen' : 'Tours'}</b> {de ? 'auf Deutsch' : 'in German'}</span>
        <span><b>{de ? 'Antwort' : 'Reply'}</b> {de ? 'in 24 Std.' : 'within 24 hrs'}</span>
        <span><b>{de ? 'Ohne' : 'No'}</b> {de ? 'Portalgebühr' : 'platform fees'}</span>
        {(market === 'open' || market === 'last') && (
          <small className="advent-market">
            {de ? 'Weihnachtsmarkt am Altstädter Ring' : 'Old Town Square Christmas market'}{' '}
            <time dateTime="01-06">{de ? 'bis 6. Januar' : 'through 6 January'}</time>
          </small>
        )}
      </div>
    </section>
  );
}
