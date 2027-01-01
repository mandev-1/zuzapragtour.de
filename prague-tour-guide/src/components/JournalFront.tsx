import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { isPragueNight } from '../config/daylight';
import { ResponsivePicture } from './site/ResponsivePicture';
import { AVATAR_SRC } from './site/Portrait';
import '../styles/journal-front.css';

function subscribeToDaylight(update: () => void) {
  const timer = window.setInterval(update, 60_000);
  document.addEventListener('visibilitychange', update);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', update);
  };
}

const nightInPrague = () => isPragueNight(Date.now());

type Story = { post: { slug: string }; href: string; title: string };

// Preview only. The site has no article views or rating feed.
const rankings = [
  { title: 'Top', slugs: ['one-day-in-prague-top-5-places', 'prague-visitor-pass-honest-review', 'prague-public-transport-tickets-apps', 'three-secret-gardens-mala-strana-prague', 'prague-food-guide'] },
  { title: 'Trending', slugs: ['weihnachtsmarkt-prag-bis-6-januar', 'prag-kostenlos-fahren-ab-65', 'svarak-winterabend-altstaedter-ring', 'josefov-juedisches-viertel-winter', 'prager-kaffeehaeuser-geheimtipps'] },
  { title: 'Best rated', slugs: ['franz-kafka-places-in-prague', 'hidden-gems-of-prague', 'prague-castle-complete-guide', 'best-photo-spots-prague', 'boat-tours-prague-vltava'] },
];

export function JournalFront({ de, items, featured }: {
  de: boolean; items: Story[]; featured: Story;
}) {
  const [active, setActive] = useState(0);
  const night = useSyncExternalStore(subscribeToDaylight, nightInPrague, () => false);
  const links = (group: typeof rankings[number]) => (
    <ul>
      {group.slugs.map(slug => {
        const item = items.find(it => it.post.slug === slug);
        return item && <li key={slug}><Link href={item.href}>{item.title}</Link></li>;
      })}
    </ul>
  );

  return (
    <header className="jf" data-night={night}>
      <div className="jf-intro">
        <h1>{de ? 'Prag' : 'Prague'} <em>Journal</em></h1>
        <div className="jf-byline">
          <img width="42" height="42" src={AVATAR_SRC} alt="" />
          <p>{de ? 'Geschichten und Tipps von ' : 'Stories and tips from '}<Link href="/zuzana-manova">Zuzana Manová</Link>, {de ? 'Stadtführerin in Prag.' : 'your local Prague guide.'}</p>
        </div>
      </div>
      <Link href={featured.href} className="jf-cover">
        <ResponsivePicture src="/images/prague-thousands-towers-sunset.jpg" alt="" sizes={night ? '(max-width: 900px) 100vw, 58vw' : '100vw'} className="jx-photo" loading="eager" fetchPriority="high" />
        <div className="jf-story">
          <span>{de ? 'Zuzanas Empfehlung' : 'Zuzana’s pick'}</span>
          <h2>{featured.title}</h2>
          <span className="jf-read">{de ? 'Artikel lesen' : 'Read article'} <span aria-hidden="true">→</span></span>
        </div>
      </Link>
      <section className="jf-selection" aria-label={de ? 'Artikelauswahl' : 'Article selection'}>
        <div className="jf-tabs" role="group" aria-label={de ? 'Rangliste' : 'Ranking'}>
          {rankings.map((group, i) => (
            <button key={group.title} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
              {group.title}
            </button>
          ))}
        </div>
        <div aria-live="polite">{links(rankings[active])}</div>
        <small>{de ? 'Vorschau mit Beispielreihenfolge' : 'Preview with sample rankings'}</small>
      </section>
    </header>
  );
}
