'use client';

/**
 * Journal articles open on warm red with the cover photograph overlapping its
 * lower edge, then continue in one reading column. Wide screens add a side
 * column with a recommended tour and contact.
 *
 * Prose comes from either the journal block renderer (scripts/render-blocks.cjs)
 * or legacy hand-authored HTML (blogTranslations.ts); both are styled by the same
 * blog-content.css. Journal maps are hydrated client-side.
 */

import React from 'react';
import '../styles/journal-article.css';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { blogPosts, type BlogPost } from '../utils/blogData';
import { postText } from '../utils/postText';
import ProgressBar from '../components/blog/ProgressBar';
import BackToTop from '../components/blog/BackToTop';
import ArticleFooter from '../components/blog/ArticleFooter';
import FloatingContact from '../components/blog/FloatingContact';
import { BRAND } from '../brand';
import { mountJournalMaps } from '../utils/journalMaps';
import { AVATAR_SRC } from '../components/site/Portrait';
import { ResponsivePicture } from '../components/site/ResponsivePicture';
import ArticleSide from '../components/blog/ArticleSide';
import { InlineMarketNote } from '../components/blog/MarketNote';
import { responsiveHtml, coverSizes } from '../utils/articleImages';

function readTimeMin(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Give every <h2> without an explicit id a stable `heading-N` anchor. */
function injectHeadingIds(html: string): string {
  let i = 0;
  return html.replace(/<h2([^>]*)>/gi, (_match, attrs: string) => {
    if (/\bid\s*=/.test(attrs)) return `<h2${attrs}>`;
    const id = `heading-${i++}`;
    return `<h2 id="${id}"${attrs}>`;
  });
}

/** `page` = an article-template page outside /blog (content/pages, e.g. /sehenswuerdigkeiten-prag). */
const BlogPostPage: React.FC<{ page?: BlogPost }> = ({ page }) => {
  const params = useParams();
  const slug = params?.slug as string | undefined;
  const { language } = useLanguage();
  const de = language === 'de';

  const post = page ?? blogPosts.find((p: any) => p.slug === slug || p.slugDe === slug);

  const rawContent = post?.contentKey ? postText(post.contentKey, language) : '';
  const processedContent = React.useMemo(() =>
    // Keep iframe URLs inert in the static HTML, before hydration or lazy loading.
    responsiveHtml(injectHeadingIds(rawContent)).replace(/(<iframe\b[^>]*?\s)src=/gi, '$1data-external-src='), [rawContent]);

  const contentRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    mountJournalMaps(contentRef.current, de);
  }, [processedContent, de]);

  if (!post) {
    notFound();
  }

  const catOf = (p: (typeof blogPosts)[number]): string =>
    (de ? p.category ?? p.tagsDe?.[0] ?? p.tags?.[0] : p.tags?.[0] ?? p.category) ?? 'Journal';

  const category = catOf(post);
  const kicker = post.kickerKey ? postText(post.kickerKey, language) : '';
  const readMins = post.readMinutes ?? (rawContent ? readTimeMin(rawContent) : null);
  const v2 = post.layout === 'v2';
  const updatedLabel = post.updatedDisplay?.[language] ?? post.updatedDisplay?.de;
  const heroAlt = post.heroAlt?.[language] ?? post.heroAlt?.de;
  const sourcesTitle = post.sourcesTitle?.[language] ?? post.sourcesTitle?.de;
  const date = postText(post.dateKey, language);
  const titlePlain = postText(post.titleKey, language);
  const titleHtml = de ? post.titleHtmlDe : post.titleHtml;
  const standfirst = postText(post.dekKey ?? post.excerptKey, language);
  const heroCap = post.heroCapKey ? postText(post.heroCapKey, language) : '';
  const sourcesHtml = post.sourcesKey ? postText(post.sourcesKey, language) : '';
  const cta = post.cta?.[language] ?? post.cta?.de;

  const relatedItems = blogPosts
    .filter((p) => p.id !== post.id)
    .slice(0, 3)
    .map((p) => ({
      id: p.id,
      href: `/blog/${de && p.slugDe ? p.slugDe : p.slug}`,
      img: p.image,
      title: postText(p.titleKey, language).replace(/<[^>]+>/g, ''),
      cat: catOf(p),
      blurb: postText(p.excerptKey, language),
    }));

  return (
    <div className="journal-page journal-article px-5 text-journal-ink antialiased">
      <ProgressBar />
      {!post.floatingCta && <BackToTop />}

      <article>
        {/* ── Article introduction ─────────────────────────────────── */}
        <header>
          <div className="font-hanken text-[14px] text-journal-mute">
            {page ? (
              <Link href="/" className="text-journal-mute no-underline hover:text-journal-ink">Start</Link>
            ) : (
              <Link href="/blog" className="text-journal-mute no-underline hover:text-journal-ink">Journal</Link>
            )}{' '}
            <span aria-hidden="true">›</span> {category}
          </div>
          {kicker && (
            <div className="journal-kicker">{kicker}</div>
          )}
          {titleHtml ? (
            <h1 dangerouslySetInnerHTML={{ __html: titleHtml }} />
          ) : (
            <h1>{titlePlain}</h1>
          )}
          {standfirst && (
            <p className="journal-intro">
              {standfirst}
            </p>
          )}
          <div className="journal-meta flex flex-wrap">
            <div className="flex items-center gap-3">
              <img src={AVATAR_SRC} alt="" className="h-11 w-11 rounded-full object-cover" />
              <div className="font-hanken text-[15px] leading-[1.4]">
                <div className="font-bold text-journal-ink">Ing. Zuzana Manová</div>
                <div className="text-journal-mute">
                  {de ? 'Staatlich geprüfte Stadtführerin, Prag' : 'State-certified tour guide, Prague'}
                </div>
              </div>
            </div>
            {updatedLabel ? (
              // Updated article: badge + first publication date (design_handoff_blog_facelift).
              <div className="flex flex-col items-end gap-1 font-hanken text-[14px] leading-[1.4] text-journal-mute">
                <span className="inline-flex items-center gap-[6px] rounded-[3px] bg-journal-blue-tint px-[9px] py-[3px] font-bold text-journal-blue">
                  <span className="h-[6px] w-[6px] rounded-full bg-journal-blue" />
                  {updatedLabel}
                </span>
                <span>
                  {de ? `Erstmals veröffentlicht am ${date}` : `First published ${date}`}
                  {readMins ? (de ? ` · Lesezeit ${readMins} Minuten` : ` · ${readMins} min read`) : ''}
                </span>
              </div>
            ) : post.datePrefix ? (
              <div className="flex flex-col items-end gap-1 font-hanken text-[14px] leading-[1.4] text-journal-mute">
                <span>{de ? `Veröffentlicht am ${date}` : `Published ${date}`}</span>
                {readMins && <span>{de ? `Lesezeit ${readMins} Minuten` : `${readMins} min read`}</span>}
              </div>
            ) : (
              <div className="font-hanken text-[14px] leading-[1.4] text-journal-mute">
                {date}
                {readMins && (
                  <>
                    <br />
                    {de ? `Lesezeit ${readMins} Minuten` : `${readMins} min read`}
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        {/* ── Cover photograph ──────────────────────────────────── */}
        {post.image && !post.noHero && (
          <figure>
            <ResponsivePicture
              src={post.image}
              alt={heroAlt ?? titlePlain}
              sizes={coverSizes(post.image, '(min-width: 1400px) 906px, (min-width: 1200px) 66vw, (min-width: 1000px) 960px, 96vw')}
              loading="eager"
              className="block h-auto w-full object-cover"
              style={{ objectPosition: post.heroLook?.pos }}
              fetchPriority="high"
            />
            {(heroCap || post.heroCredit) && (
              <figcaption className="mt-[10px] font-hanken text-[13px] leading-[1.5] text-journal-mute">
                {heroCap && <span dangerouslySetInnerHTML={{ __html: heroCap }} />}
                {post.heroCredit && (
                  <span className="journal-credit text-journal-faint">
                    {heroCap ? ' ' : ''}
                    {de ? 'Bild' : 'Photo'}: {post.heroCredit}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        )}

        {/* ── Article body ──────────────────────────────────────────── */}
        <div className="pb-[clamp(3rem,7vh,4.5rem)]">
          <div className={v2 ? 'blog-content blog-content--v2' : 'blog-content'} data-track-section="article">
            {post.contentKey ? (
              <>
                <div ref={contentRef} dangerouslySetInnerHTML={{ __html: processedContent }} />
                <InlineMarketNote body={contentRef} html={processedContent} />
              </>
            ) : (
              <p>{standfirst}</p>
            )}
          </div>

          {/* Closing CTA (facelift articles bring their own as a `cta` block) */}
          {!post.hasCtaBlock && (
          <aside data-track-section="article-cta" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 bg-journal-panel p-[22px]">
            <div className="min-w-0 flex-[1_1_300px]">
              <div className="font-hanken text-[15px] font-bold text-journal-ink">
                {cta?.title ?? (de ? 'Prag mit Zuzana erleben' : 'Experience Prague with Zuzana')}
              </div>
              <p className="m-0 mt-[6px] font-hanken text-[16px] leading-[1.5] text-journal-ink">
                {cta?.text ? (
                  <span dangerouslySetInnerHTML={{ __html: `${cta.text} ` }} />
                ) : de ? (
                  'Private Stadtführungen auf Deutsch, in Ihrem Tempo. Unverbindlich anfragen oder direkt anrufen: '
                ) : (
                  'Private walking tours at your own pace. Send a no-obligation enquiry or call directly: '
                )}
                <a href={`tel:${BRAND.phoneRaw}`} className="font-semibold text-journal-ink underline underline-offset-[3px] hover:text-journal-ink">
                  {BRAND.phone}
                </a>
              </p>
            </div>
            <Link
              href="/book#contact-title"
              className="shrink-0 rounded-[4px] bg-journal-burgundy px-5 py-3 font-hanken text-[15px] font-semibold text-white no-underline transition-colors hover:bg-journal-burgundy-hover hover:text-white"
            >
              {cta?.button ?? (de ? 'Tour anfragen' : 'Request a tour')}
            </Link>
          </aside>
          )}

          {sourcesHtml && (
            <section data-track-section="sources" className="mt-14 border-t-[3px] border-journal-ink pt-[14px] font-hanken">
              <h2 className="m-0 text-[20px] font-bold text-journal-ink">{sourcesTitle ?? (de ? 'Quellen' : 'Sources')}</h2>
              <ol className="journal-sources" dangerouslySetInnerHTML={{ __html: sourcesHtml }} />
            </section>
          )}

          {!v2 && (
          <ArticleFooter
            tags={de ? (post.tagsDe ?? post.tags) : post.tags}
            author={{
              portrait: { src: AVATAR_SRC, alt: 'Ing. Zuzana Manová' },
              kicker: de ? 'Über die Autorin' : 'About the Author',
              name: 'Ing. Zuzana Manová',
              bio: de
                ? 'In Prag geboren und aufgewachsen. Staatlich geprüfte Stadtführerin mit Tausenden von Touren und tiefem Fachwissen über die Geschichte und Architektur der Stadt. Studium der Geschichte mit Spezialisierung auf moderne Architektur. Zertifiziert für das Jüdische Viertel.'
                : 'Born and raised in Prague. State-certified tour guide with thousands of tours and deep expertise in the city\'s history and architecture. Degree in history with a specialisation in modern architecture. Certified guide for the Jewish Quarter.',
              credentials: de
                ? ['In Prag geboren & aufgewachsen', 'Staatlich zertifiziert', 'Jüdisches Viertel — Zertifikat', 'Moderne Architektur']
                : ['Born & raised in Prague', 'State-certified guide', 'Jewish Quarter — certified', 'Modern architecture'],
            }}
          />
          )}
        </div>

        <ArticleSide />
      </article>

      {post.floatingCta && <FloatingContact />}

      {/* ── Related (facelift articles link onward in their own "Weiterlesen") ── */}
      {!v2 && relatedItems.length > 0 && (
        <section data-track-section="related" className="mx-auto max-w-[1160px] border-t border-journal-rule pb-[clamp(3.5rem,8vh,5rem)] pt-10">
          <h2 className="m-0 font-hanken text-[20px] font-bold text-journal-ink">
            {de ? 'Weiterlesen im Journal' : 'More from the journal'}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 min-[860px]:grid-cols-3">
            {relatedItems.map((r) => (
              <Link key={r.id} href={r.href} className="group flex flex-col text-journal-ink no-underline">
                <div className="relative mb-4 aspect-[3/2] overflow-hidden rounded-lg bg-journal-panel">
                  <ResponsivePicture src={r.img} alt="" sizes="(min-width: 1200px) 420px, (min-width: 860px) 34vw, (min-width: 640px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <span className="font-hanken text-[14px] font-bold text-journal-blue">{r.cat}</span>
                <h3 className="m-0 mb-2 mt-[6px] font-news text-[22px] font-semibold leading-[1.2] text-journal-ink group-hover:text-journal-blue-hover">{r.title}</h3>
                <p className="m-0 font-hanken text-[15px] leading-[1.5] text-journal-mute">{r.blurb}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogPostPage;
