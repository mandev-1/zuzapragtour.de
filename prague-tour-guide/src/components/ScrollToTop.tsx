'use client';

import { useEffect, Suspense } from 'react';
import Lenis from 'lenis';
import { usePathname, useSearchParams } from 'next/navigation';

let lenis: Lenis | null = null;

/** To the top at once. Lenis has to know, or a scroll it is still finishing would carry on over the new page. */
const toTop = () => {
  lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
};

const ScrollToTopInner: React.FC = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hash = typeof window !== 'undefined' ? window.location.hash : '';

  useEffect(() => {
    if (!hash) {
      toTop();
      return;
    }

    toTop();

    const id = hash.replace(/^#/, '');
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        return true;
      }
      return false;
    };

    if (tryScroll()) return;

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (tryScroll() || attempts > 40) clearInterval(timer);
    }, 50);

    return () => clearInterval(timer);
  }, [pathname, searchParams, hash]);

  return null;
};

const ScrollToTop: React.FC = () => {
  const pathname = usePathname();
  const disableLenis = pathname === '/bewerten' || Boolean(pathname?.startsWith('/bewerten/'));

  useEffect(() => {
    if (disableLenis) return;
    const smooth = new Lenis({
      autoRaf: true,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    lenis = smooth;
    return () => {
      smooth.destroy();
      lenis = null;
    };
  }, [disableLenis]);

  return (
    <Suspense fallback={null}>
      <ScrollToTopInner />
    </Suspense>
  );
};

export default ScrollToTop;
