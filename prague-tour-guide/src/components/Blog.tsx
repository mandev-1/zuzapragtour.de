'use client';

/**
 * Blog — journal index, v5.
 *
 * A full-width photo with the H1 and a link to the featured post, a band with the three articles about
 * choosing a guide (the topic this page should rank for), then category pills,
 * search and the list: nine cards, the rest as compact rows. Every article is
 * linked in the static HTML, there is no pager (search engines never saw pages
 * 2 and 3, they were built in the browser). Below 720px the cards become rows.
 * Layout lives in src/styles/journal-index.css.
 */

import { LegalLinks } from './LegalLinks';
import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { blogPosts } from '../utils/blogData';
import { postText } from '../utils/postText';
import { BRAND } from '../brand';
import AdSlot from './AdSlot';
import { ADSENSE_ENABLED, ADSENSE_SLOTS } from '../config/adsense';
import { ResponsivePicture } from './site/ResponsivePicture';
import responsiveImages from '../data/responsiveImages.json';

const CATEGORIES_DE = ['Alle', 'Praktischer Rat', 'Geschichte', 'Restaurants', 'Prag erleben'];
const CATEGORIES_EN = ['All', 'Practical Tips', 'History', 'Restaurants', 'Experience Prague'];
const FALLBACK_CATEGORY = 4; // "Prag erleben"

/** Category match order: a hit in the title wins, then tags/excerpt (reverse order). */
const CATEGORY_RE: [number, RegExp][] = [
  [3, /restaurant|food|essen|küche|cuisine|kaffee|coffee|wein|wine|kulinar|bier|beer|svíčková|náplavka|spirituosen|spirits|trdelník/i],
  [2, /geschichte|history|kultur|culture|jüdisch|jewish|bibliothek|library|revolution|architektur|klementinum|königin|museum|velvet|havel|kafka/i],
  [1, /reisetipp|praktisch|practical|tip|pass|budget|transport|hotel|planung|planning|ticket|karte|visa|geld|money/i],
];

const MONTHS_DE = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Articles shown as cards; the rest follow as rows. */
const CARDS = 9;

/** The articles about finding a guide, in the band under the hero. */
const GUIDE_SLUGS = ['how-to-choose-prague-tour-guide', 'prag-besichtigen-stadtfuehrer', 'guide-fuer-firmengruppe-prag-buchen'];

/* Journal ad inventory: one slot after the cards (970×250 desktop, 300×250 mobile),
   carrying the required "ANZEIGE" label. Flip to false to hide it. */
const SHOW_ADS = true;

function readTimeMin(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function thumbOf(src: string): string {
  // Optimized copies (/images/web/*.webp) share the thumbnail of their original in /images/thumbs/.
  const web = /^\/images\/web\/(.+)\.webp$/i.exec(src);
  if (web) return `/images/thumbs/${web[1]}.jpg`;
  const dir = src.substring(0, src.lastIndexOf('/'));
  const file = src.substring(src.lastIndexOf('/') + 1).replace(/\.png$/i, '.jpg');
  return `${dir}/thumbs/${file}`;
}

/** Responsive photo; one that has no generated sizes yet (new article from the admin) uses its thumbnail. */
const Photo = ({ src, sizes, eager }: { src: string; sizes: string; eager?: boolean }) => (
  <ResponsivePicture
    src={src in responsiveImages || eager ? src : thumbOf(src)}
    alt=""
    sizes={sizes}
    className="jx-photo"
    loading={eager ? 'eager' : 'lazy'}
    fetchPriority={eager ? 'high' : undefined}
  />
);

const Arrow = () => (
  <svg className="jx-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Blog: React.FC = () => {
  const { t, language } = useLanguage();
  const de = language === 'de';
  const categories = de ? CATEGORIES_DE : CATEGORIES_EN;
  const [activeFilter, setActiveFilter] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const items = React.useMemo(() => {
    const months = de ? MONTHS_DE : MONTHS_EN;
    return [...blogPosts]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((post) => {
        const title = stripTags(postText(post.titleKey, language));
        const excerpt = postText(post.excerptKey, language);
        const hay = [...post.tags, ...(post.tagsDe ?? []), excerpt].join(' ');
        const explicit = post.category ? CATEGORIES_DE.indexOf(post.category) : -1;
        const hit =
          CATEGORY_RE.find(([, re]) => re.test(title)) ?? [...CATEGORY_RE].reverse().find(([, re]) => re.test(hay));
        const ci = explicit > 0 ? explicit : hit ? hit[0] : FALLBACK_CATEGORY;
        const content = post.contentKey ? postText(post.contentKey, language) : '';
        const mins = post.readMinutes ?? (content ? readTimeMin(content) : 0);
        const dateLabel = postText(post.dateKey, language);
        const dm = /^(\d{4})-(\d{2})-(\d{2})/.exec(post.date);
        const dateShort = dm ? (de ? `${+dm[3]}. ${months[+dm[2] - 1]} ${dm[1]}` : `${months[+dm[2] - 1]} ${+dm[3]}, ${dm[1]}`) : dateLabel;
        const read = mins >= 3 ? (de ? `Lesezeit ${mins} Min.` : `${mins} min read`) : '';
        return {
          post,
          title,
          excerpt,
          hay: `${hay} ${title}`.toLowerCase(),
          ci,
          metaShort: [dateShort, read].filter(Boolean).join(' · '),
          href: `/blog/${de && post.slugDe ? post.slugDe : post.slug}`,
          image: post.image,
        };
      });
  }, [t, de]);
  type Item = (typeof items)[number];

  const q = searchQuery.trim().toLowerCase();
  const isFiltering = activeFilter !== 0 || q !== '';
  const filtered = items.filter((it) => (activeFilter === 0 || it.ci === activeFilter) && (!q || it.hay.includes(q)));
  const featured: Item | null = items.find((it) => it.post.pinned) ?? items[0] ?? null;
  const guides = GUIDE_SLUGS.map((slug) => items.find((it) => it.post.slug === slug)).filter((it): it is Item => !!it);
  const list = isFiltering ? filtered : items.filter((it) => it !== featured && !guides.includes(it));
  const rows = list.slice(CARDS);

  const listHeading = isFiltering
    ? `${filtered.length} ${de || filtered.length !== 1 ? (de ? 'Artikel' : 'articles') : 'article'}${activeFilter ? ` in ${categories[activeFilter]}` : ''}`
    : de ? 'Neueste Artikel' : 'Latest articles';

  const pickCategory = (i: number, e: React.MouseEvent<HTMLButtonElement>) => {
    setActiveFilter(i);
    // Mobile: bring the tapped pill to the middle of the scrolling row.
    const pill = e.currentTarget;
    const row = pill.parentElement;
    if (row && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2, behavior: 'smooth' });
    }
  };

  const ad = SHOW_ADS && !isFiltering && (
    <div className="jx-ad">
      <div className="jx-ad__label">{de ? 'Anzeige' : 'Advertisement'}</div>
      <div id="ad-journal-billboard" className="jx-ad__box">
        {ADSENSE_ENABLED && ADSENSE_SLOTS.journalBillboard ? (
          <AdSlot slot={ADSENSE_SLOTS.journalBillboard} />
        ) : (
          <span>
            {de ? 'Ihre Werbung hier — ' : 'Your ad here — '}
            <a href={`mailto:${BRAND.email}`}>{de ? 'Mediadaten anfragen' : 'request media kit'}</a>
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="journal-page journal-index text-journal-ink antialiased">
      {/* ── Hero: one evening photo from edge to edge, as on the homepage ── */}
      <header className="jx-hero">
        <Photo src="/images/prague-thousands-towers-sunset.jpg" sizes="(min-width: 900px) 100vw, 190vw" eager />
        <div className="jx-hero__inner">
          <div>
            <p className="jx-kicker">{de ? 'Briefe aus Praha' : 'Letters from Praha'}</p>
            <h1>
              {de ? <>Ihr Prag-Tourguide <em>zum Lesen</em></> : <>Your Prague tour guide, <em>in writing</em></>}
            </h1>
            <p className="jx-hero__lede">
              {de
                ? <>Was ich meinen Gästen unterwegs erzähle, schreibe ich hier auf. <Link href="/zuzana-manova">Zuzana Manová</Link>, zertifizierte Stadtführerin in Prag</>
                : <>What I tell my guests along the way, written down. <Link href="/zuzana-manova">Zuzana Manová</Link>, certified guide in Prague</>}
            </p>
          </div>
          {featured && (
            <Link href={featured.href} className="jx-feature">
              <span>{de ? 'Empfohlener Artikel' : 'Featured article'}</span>
              <b>{featured.title}</b>
              <Arrow />
            </Link>
          )}
        </div>
      </header>

      {/* ── Choosing a guide ────────────────────────────────────── */}
      <section className="jx-guide">
        <div className="jx-guide__head">
          <h2>{de ? <>Den passenden Tourguide <em>in Prag finden</em></> : <>Finding the right <em>guide in Prague</em></>}</h2>
          <div>
            <p>
              {de
                ? 'Reiseführer in der Tasche, große Gruppe oder private Stadtführung? Diese Artikel helfen Ihnen bei der Wahl.'
                : 'A guidebook in your pocket, a large group or a private tour? These articles help you choose.'}
            </p>
            <Link href="/tours" className="jx-guide__more">{de ? 'Private Stadtführungen ansehen' : 'See the private tours'}<Arrow /></Link>
          </div>
        </div>
        <div className="jx-guide__list">
          {guides.map((it) => (
            <Link key={it.post.id} href={it.href}>
              <h3>{it.title}</h3>
              <p>{it.excerpt}</p>
              <Arrow />
            </Link>
          ))}
        </div>
      </section>

      <div className="jx-shell">
        {/* ── Article list ───────────────────────────────────────── */}
        <section className="jx-list">
          <div className="jx-bar">
            <h2 aria-live="polite">{listHeading}</h2>
            <div className="jx-chips">
              {categories.map((cat, i) => (
                <button key={cat} type="button" className="jx-chip" aria-pressed={activeFilter === i} onClick={(e) => pickCategory(i, e)}>
                  {cat}
                </button>
              ))}
            </div>
            <label className="jx-search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-5-5" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={de ? 'Im Journal suchen' : 'Search the journal'}
                placeholder={de ? 'Im Journal suchen…' : 'Search the journal…'}
              />
            </label>
          </div>

          {list.length === 0 && <p className="jx-empty">{de ? 'Keine Artikel gefunden.' : 'No articles found.'}</p>}

          <div className="jx-grid">
            {list.slice(0, CARDS).map((it, i) => (
              <Link key={it.post.id} href={it.href} className={`jx-card${i === 0 && !isFiltering ? ' is-lead' : ''}`}>
                <div className="jx-card__media">
                  <Photo src={it.image} sizes={i === 0 && !isFiltering ? '(max-width: 719px) 100vw, 60vw' : '(max-width: 719px) 160px, (max-width: 1199px) 45vw, 30vw'} />
                </div>
                <div className="jx-card__body">
                  <div className="jx-card__cat">{categories[it.ci]}</div>
                  <h3 className="jx-card__title">{it.title}</h3>
                  <p className="jx-card__excerpt">{it.excerpt}</p>
                  <div className="jx-card__meta">{it.metaShort}</div>
                </div>
              </Link>
            ))}
          </div>

          {ad}

          {rows.length > 0 && (
            <>
              {!isFiltering && <h2 className="jx-rows__h2">{de ? 'Alle weiteren Artikel über Prag' : 'All other articles about Prague'}</h2>}
              <div className="jx-rows">
                {rows.map((it) => (
                  <Link key={it.post.id} href={it.href} className="jx-row">
                    <div className="jx-row__media"><Photo src={it.image} sizes="200px" /></div>
                    <div>
                      <h3>{it.title}</h3>
                      <div className="jx-card__meta">{categories[it.ci]} · {it.metaShort}</div>
                    </div>
                    <Arrow />
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ── About this journal ─────────────────────────────────── */}
        <section className="jx-about">
          <h2>{de ? 'Über dieses Journal' : 'About this journal'}</h2>
          <div className="jx-about__text">
            {de ? (
              <>
                <p>
                  Dieses Journal ist kein Reiseführer im klassischen Sinn. Es ist die Sammlung dessen, was ich meinen Gästen sage – bevor die
                  Tour beginnt, wenn niemand zuhört, und wenn sie am Ende fragen: „Wohin wirklich?“ Ich bin in Prag geboren, an der
                  Karls-Universität ausgebildet und staatlich zertifizierte Stadtführerin. Prag ist nicht mein Job. Es ist meine Stadt.
                </p>
                <p>
                  Die Artikel behandeln, was die großen Reiseportale weglassen: welche Wechselstuben Sie meiden sollten, welche Restaurants in
                  Vinohrady und Karlín wirklich kochen und warum die Karlsbrücke um 6 Uhr morgens eine andere Stadt ist als um 14 Uhr. Alles
                  auf Deutsch, alles aus erster Hand.
                </p>
              </>
            ) : (
              <>
                <p>
                  This journal is not a travel guide in the conventional sense. It is the collection of what I tell my guests – before the
                  tour starts, when nobody is listening, and when they ask at the end: “Where should we really go?” I was born in Prague,
                  trained at Charles University and am a state-certified guide. Prague is not my job. It is my city.
                </p>
                <p>
                  The articles cover what the big travel portals leave out: which exchange booths to avoid, which restaurants in Vinohrady
                  and Karlín actually cook, and why Charles Bridge at 6am is a different city than at 2pm. All first-hand.
                </p>
              </>
            )}
          </div>
        </section>

        <aside className="jx-cta">
          <div className="jx-cta__text">
            <div className="jx-cta__title">{de ? 'Prag mit Zuzana erleben' : 'Experience Prague with Zuzana'}</div>
            <p>
              {de
                ? 'Private Stadtführungen auf Deutsch, in Ihrem Tempo. Unverbindlich anfragen oder direkt anrufen: '
                : 'Private walking tours at your own pace. Send a no-obligation enquiry or call directly: '}
              <a href={`tel:${BRAND.phoneRaw}`}>{BRAND.phone}</a>
            </p>
          </div>
          <Link href="/book#contact-title" className="jx-cta__btn">
            {de ? 'Tour anfragen' : 'Request a tour'}
          </Link>
        </aside>
        <div className="my-8 font-hanken text-ink"><LegalLinks /></div>
      </div>
    </div>
  );
};

export default Blog;
