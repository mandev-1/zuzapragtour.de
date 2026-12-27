'use client';

/**
 * /bewertungen: guest reviews that lead to an enquiry. It answers the doubts
 * before an enquiry, each backed by a guest, while Zuzana and the button stay in
 * view. Quotes come from src/data/reviews.ts. Not to be confused with
 * /bewerten, the page where guests write one. German only, like the visible site.
 */

import React from 'react';
import Link from 'next/link';
import { BRAND } from '../brand';
import { ALL_REVIEWS, PLATFORMS } from '../data/reviews';
import { Arrow } from '../components/home-tours/shared';
import { Portrait } from '../components/site/Portrait';
import { Stars } from '../components/site/SiteUI';
import '../styles/legal-wide.css';
import '../styles/bewertungen.css';

const [CHRISTIAN_E, ADO, CHRISTIAN] = ALL_REVIEWS;

/* Answers only repeat what the site already says (tour FAQs, /book); the deposit is from the owner, 2026-12-27. */
const QA = [
  { q: 'Sind wir wirklich unter uns?', a: 'Ja. Jede Tour ist privat: nur Sie, Ihre Begleitung und ich. Ich führe ausschließlich auf Deutsch.', review: ADO },
  { q: 'Richtet sich die Tour nach uns?', a: 'Ihr Tempo, Ihre Interessen. Wenn Sie irgendwo länger bleiben möchten, bleiben wir länger. Sagen Sie mir vorher, wie gut Sie zu Fuß sind, dann passe ich die Strecke an.', review: CHRISTIAN },
  { q: 'Was erfahren wir, das nicht im Reiseführer steht?', a: 'Ich bin gebürtige Pragerin und führe seit 1986 Gäste durch meine Stadt. Ich bin zertifizierte Stadtführerin und beim Jüdischen Museum akkreditiert.', review: CHRISTIAN_E },
  { q: 'Was kostet eine Tour?', a: 'Der Preis hängt von Dauer und Gruppengröße ab. Nennen Sie mir beides, dann bekommen Sie ein persönliches Angebot. Die Anfrage verpflichtet Sie zu nichts.' },
  { q: 'Müssen wir etwas anzahlen?', a: 'In der Regel nicht. Zahlung und Stornierung besprechen wir persönlich, bevor Sie fest zusagen.' },
];

const AskButton = () => (
  <Link href="/book#contact-title" className="rv-btn">Unverbindlich anfragen<Arrow /></Link>
);

function Quote({ review }: { review: (typeof ALL_REVIEWS)[number] }) {
  return (
    <figure className="rv-quote">
      <blockquote className="font-italic italic">„{review.de.quote}“</blockquote>
      <figcaption>
        <b>{review.de.who}</b>
        <a href={review.href} target="_blank" rel="noopener noreferrer">{review.de.src}</a>
      </figcaption>
    </figure>
  );
}

export default function BewertungenPage() {
  return (
    <div className="premium-inner legal-wide rv-page">
      <div className="rv-shell rv-top">
        <aside>
          <Portrait alt="Zuzana Manová vor der Astronomischen Uhr" sizes="(min-width: 900px) 34vw, (min-width: 760px) 50vw, 100vw" loading="eager" fetchPriority="high" />
          <div>
            <AskButton />
            <p>Oder rufen Sie mich an: <a href={`tel:${BRAND.phoneRaw}`}>{BRAND.phone}</a></p>
          </div>
        </aside>
        <div className="rv-main">
          <h1 className="font-display">Was Sie vor der Anfrage wissen möchten</h1>
          <a href={BRAND.tripadvisor} target="_blank" rel="noopener noreferrer" className="rv-rating">
            <Stars size={20} />
            <span><b>4,9 von 5</b> aus 19 Bewertungen auf TripAdvisor</span>
          </a>
          {QA.map(({ q, a, review }) => (
            <section key={q}>
              <h2 className="font-display">{q}</h2>
              <p>{a}</p>
              {review && <Quote review={review} />}
            </section>
          ))}
          <section>
            <h2 className="font-display">Wie geht es nach der Anfrage weiter?</h2>
            <ol>
              <li>Sie schreiben mir, wann Sie kommen und was Sie interessiert.</li>
              <li>Ich antworte persönlich, in der Regel innerhalb von 24 Stunden, mit einem Vorschlag und dem Preis.</li>
              <li>Erst wenn Ihnen beides gefällt, vereinbaren wir Termin und Treffpunkt.</li>
            </ol>
            <AskButton />
          </section>
        </div>
      </div>

      {/* The note on the origin of the reviews is required by German law (UWG § 5b Abs. 3). */}
      <section className="rv-shell rv-sources">
        <h2 className="font-display">Alle Bewertungen an der Quelle</h2>
        <ul>
          {PLATFORMS.map((p) => (
            <li key={p.site}>
              <a href={p.href} target="_blank" rel="noopener noreferrer"><b>{p.site}</b><span>{p.text}</span></a>
            </li>
          ))}
        </ul>
        <p>
          Diese Seite zeigt eine Auswahl in Auszügen, im Wortlaut. Die Bewertungen wurden auf den genannten Plattformen abgegeben. Ob die
          Verfasser tatsächlich an einer Führung teilgenommen haben, prüfe ich hier nicht zusätzlich.
        </p>
      </section>

      {/* Below 900px the way to the enquiry stays at the bottom edge while the page is on screen. */}
      <div className="rv-bar"><AskButton /></div>
    </div>
  );
}
