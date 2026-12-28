'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '../context/LanguageContext';
import { isPragkennerSite } from '../config/siteBrand';
import { MobileMenu } from './MobileMenu';

/** Primary nav — premium 0003 design. /blog is labelled "Journal". */
const NAV: { href: string; key?: string; label?: string }[] = [
  { href: '/tours', key: 'nav.tours' },
  { href: '/zuzana-manova', key: 'nav.zuzana' },
  { href: '/blog', label: 'Journal' },
  { href: '/contact', key: 'nav.contact' },
];

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { t, language } = useLanguage();
  const de = language === 'de';
  const pathname = usePathname();
  // A link to another page keeps the menu up until that page is there, so it
  // fades into the new page and not back into the old one first.
  React.useEffect(() => setIsMenuOpen(false), [pathname]);
  const path = (href: string) => href.split('#')[0].replace(/(.)\/$/, '$1');
  const onNavigate = (href: string) => {
    if (path(href) === path(pathname ?? '')) setIsMenuOpen(false);
  };

  // Mobile menu: full screen, under the header. While open the page can't
  // scroll; Escape or reaching the desktop breakpoint closes it. It stays
  // mounted a moment longer to fade out.
  const [menuMounted, setMenuMounted] = React.useState(false);
  React.useEffect(() => {
    if (isMenuOpen) {
      setMenuMounted(true);
      return;
    }
    const timer = setTimeout(() => setMenuMounted(false), 300);
    return () => clearTimeout(timer);
  }, [isMenuOpen]);
  React.useEffect(() => {
    if (!isMenuOpen) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onDesktop = () => {
      if (desktop.matches) setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [isMenuOpen]);

  // Transparent over the cinematic home hero; turns glassy-solid once the guest
  // scrolls past it. Every other page ships solid. Also transparent over the
  // open mobile menu, which is dark on every page.
  const isHome = pathname === '/';
  const [solid, setSolid] = React.useState(!isHome);
  React.useEffect(() => {
    if (!isHome) {
      setSolid(true);
      return;
    }
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);
  const light = isMenuOpen || (isHome && !solid);

  // Journal articles (design_handoff_blog_orte): the header slides away while the
  // guest reads downwards and comes back on any upward scroll.
  // Same for pages in the article template outside /blog (content/pages).
  const isArticle = (pathname ?? '').startsWith('/blog/') || pathname === '/sehenswuerdigkeiten-prag';
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    setHidden(false);
    if (!isArticle) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return; // ignore jitter / momentum bounce
      setHidden(y > lastY && y > 80);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isArticle]);
  const hide = hidden && !isMenuOpen;

  // On the homepage winter hero variant (A/B test `ab-hero`), soften the
  // header CTA from "Tour buchen" to "Programm planen" to avoid binding-order friction.
  const [winterHero, setWinterHero] = React.useState(false);
  React.useEffect(() => {
    if (!isHome) {
      setWinterHero(false);
      return;
    }
    const sync = () => {
      const root = document.documentElement.dataset;
      setWinterHero((root.heroView ?? root.abHero) === 'b');
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-hero-view', 'data-ab-hero'] });
    return () => mo.disconnect();
  }, [isHome]);
  const bookLabel = winterHero ? (de ? 'Programm planen' : 'Plan programme') : t('contact.booking.header.title');

  // "Tour buchen" leads to the enquiry form, so it is left out where the form is.
  const onEnquiry = ['/book', '/contact'].includes(path(pathname ?? ''));
  // Tour pages below 1024px have their own button in view, with the tour filled in.
  const onTour = (pathname ?? '').startsWith('/tours/');
  const isActive = (href: string) => pathname === href || (href !== '/' && (pathname ?? '').startsWith(href));
  const navLabel = (n: (typeof NAV)[number]) => (n.label ? n.label : t(n.key as any));

  const linkClass = (active: boolean) =>
    `font-sans text-[12px] uppercase tracking-[0.14em] transition-colors duration-200 ${
      light ? (active ? 'text-ivory' : 'text-ivory/80 hover:text-ivory') : active ? 'text-ink' : 'text-ink-mute hover:text-ink'
    }`;

  const brand = (
    <Link href="/" className="flex min-w-0 items-center gap-3 lg:shrink-0" onClick={() => onNavigate('/')}>
      {isPragkennerSite ? (
        <img
          src="/Vector.svg"
          alt="PragKenner"
          className="h-9 w-auto max-w-[min(100%,11rem)] object-contain object-right"
          width={124}
          height={109}
          decoding="async"
        />
      ) : (
        <span
          className={`min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-display text-[clamp(19px,5.4vw,24px)] tracking-[0.02em] transition-colors duration-300 lg:text-[1.35rem] ${
            light ? 'text-ivory' : 'text-ink'
          }`}
        >
          ZuzaPragTour
        </span>
      )}
    </Link>
  );

  const desktopNav = (
    <nav className="hidden items-center gap-[2.4rem] lg:flex">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} className={linkClass(isActive(n.href))}>
          {navLabel(n)}
        </Link>
      ))}
      {!onEnquiry && (
        <Link
          href="/book#contact-title"
          className={`border px-[1.3rem] py-[0.7rem] font-sans text-[12px] uppercase tracking-[0.14em] transition-colors duration-300 ${
            light ? 'border-ivory/55 text-ivory hover:bg-ivory hover:text-ink' : 'border-ink text-ink hover:bg-ink hover:text-paper'
          }`}
        >
          {t('contact.booking.header.title')}
        </Link>
      )}
    </nav>
  );

  // Mobile: "Tour buchen" stays one tap away next to a 44px menu button. The open
  // menu has its own, so there the button says "Schließen" in words instead.
  const mobileActions = (
    <div className="flex shrink-0 items-center gap-1 lg:hidden">
      {!isMenuOpen && !onEnquiry && !onTour && (
        <Link
          href="/book#contact-title"
          className="flex min-h-[40px] items-center whitespace-nowrap rounded-[4px] bg-journal-burgundy px-[clamp(10px,3.6vw,14px)] font-sans text-[clamp(13px,3.8vw,14px)] font-semibold text-white no-underline transition-colors hover:bg-journal-burgundy-hover hover:text-white"
        >
          {bookLabel}
        </Link>
      )}
      <button
        type="button"
        className={`${isMenuOpen ? '-mr-4' : '-mr-[10px]'} flex h-11 min-w-[44px] items-center justify-center gap-2 border-0 bg-transparent px-[10px] py-0 font-hanken text-[16px] font-semibold ${light ? 'text-ivory' : 'text-ink'}`}
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label={isMenuOpen ? (de ? 'Menü schließen' : 'Close menu') : de ? 'Menü öffnen' : 'Open menu'}
      >
        {isMenuOpen && (de ? 'Schließen' : 'Close')}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d={isMenuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
        </svg>
      </button>
    </div>
  );

  // Rendered outside <header> (its backdrop-filter / transform would trap a
  // fixed panel) and only while open, so its fonts aren't fetched on every page.
  const mobileMenu = (
    <MobileMenu
      open={isMenuOpen}
      label={de ? 'Menü' : 'Menu'}
      items={NAV.map((n) => ({ href: n.href, label: navLabel(n), active: isActive(n.href) }))}
      bookLabel={bookLabel}
      className={isHome ? 'px-6 min-[900px]:px-[clamp(1.5rem,5vw,5rem)]' : 'px-[clamp(1.5rem,5vw,5rem)]'}
      onNavigate={onNavigate}
    />
  );

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed top-0 z-50 w-full transition-[background-color,border-color,padding,transform] duration-300 ${
          light
            ? 'border-b border-transparent bg-transparent'
            : 'border-b border-rule/70 bg-[rgba(250,246,236,0.82)] backdrop-blur-[16px] backdrop-saturate-150'
        } ${hide ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div
          className={`flex flex-nowrap items-center justify-between gap-x-[clamp(8px,3vw,24px)] px-[clamp(1.5rem,5vw,5rem)] py-[0.6rem] transition-[padding] duration-300 ${
            light ? 'lg:py-[1.5rem]' : 'lg:py-[1.05rem]'
          }`}
        >
          {brand}
          {desktopNav}
          {mobileActions}
        </div>
      </header>
      {(isMenuOpen || menuMounted) && mobileMenu}
    </>
  );
};

export default Header;
