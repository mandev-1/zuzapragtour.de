'use client';

/**
 * /bewertungen: guest reviews word for word, each linked to its platform.
 * New reviews go into src/data/reviews.ts. Not to be confused with /bewerten,
 * the page where guests write one. The text on the origin of the reviews is
 * required by German law (UWG § 5b Abs. 3).
 */

import { useLanguage } from '../context/LanguageContext';
import { ALL_REVIEWS, PLATFORMS } from '../data/reviews';
import { Btn, PageBanner } from '../components/site/SiteUI';
import '../styles/legal-wide.css';
import '../styles/bewertungen.css';

export default function BewertungenPage() {
  const de = useLanguage().language !== 'en';
  return (
    <div className="premium-inner legal-wide reviews-page">
      <PageBanner
        kicker={de ? 'Bewertungen' : 'Reviews'}
        title={de ? 'Worte meiner Gäste' : 'Words from my guests'}
        sub={de
          ? 'Die Zitate stehen hier im Wortlaut. Der Link bei jedem Zitat führt zur Plattform, auf der die Bewertung veröffentlicht wurde.'
          : 'Reviews translated from German. The link with each one leads to the platform where it was published.'}
      />

      <section className="rp-shell rp-list" aria-label={de ? 'Gästestimmen' : 'Guest reviews'}>
        {ALL_REVIEWS.map((r) => {
          const text = de ? r.de : r.en;
          return (
            <figure key={text.quote} className="rp-item">
              <blockquote className="font-display text-ink">{de ? `„${text.quote}“` : `“${text.quote}”`}</blockquote>
              <figcaption className="font-sans">
                <span className="rp-who">{text.who}</span>
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="rp-link">{text.src}</a>
              </figcaption>
            </figure>
          );
        })}
      </section>

      <section className="rp-shell rp-sources">
        <h2 className="font-display text-ink">{de ? 'Alle Bewertungen an der Quelle' : 'All reviews at the source'}</h2>
        <ul className="font-sans">
          {PLATFORMS.map((p) => (
            <li key={p.site}>
              <a href={p.href} target="_blank" rel="noopener noreferrer">
                <span className="rp-site font-display">{p.site}</span>
                <span className="rp-rating">{de ? p.de : p.en}</span>
                <span className="rp-link">{de ? 'Dort lesen' : 'Read there'}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="font-body text-ink-soft">
          {de
            ? 'Diese Seite zeigt eine Auswahl in Auszügen. Die Bewertungen wurden auf den genannten Plattformen abgegeben. Ob die Verfasser tatsächlich an einer Führung teilgenommen haben, prüfe ich hier nicht zusätzlich. Für die Veröffentlichung gelten die Regeln der jeweiligen Plattform.'
            : 'This page shows a selection of excerpts. The reviews were submitted on the platforms named. I do not additionally check here whether the authors actually took part in a tour. Publication follows the rules of each platform.'}
        </p>
        <Btn href="/book#contact-title" variant="solid" arrow>{de ? 'Tour anfragen' : 'Enquire about a tour'}</Btn>
      </section>
    </div>
  );
}
