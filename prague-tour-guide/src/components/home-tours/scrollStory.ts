'use client';

import React from 'react';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Share of a tour's scroll distance in which it stays fully open, on each side. */
const REST = 0.2;
/** Extra distance before the first and after the last tour, in tours. */
const HOLD = 0.35;

/**
 * Turns the page scroll (smoothed by Lenis) into CSS variables on a pinned section:
 *   --pos       number of the open tour, 0 … count − 1, with fractions between two tours
 *   --o0 …      how far each tour is open, 0 … 1
 *   --in        0 … 1 while the section comes into view
 * When the scroll stops between two tours, the nearer one opens. The mouse and the
 * keyboard can open another tour until the page scrolls on.
 * The section's first child is the part that stays on screen.
 */
export function useScrollStory(count: number) {
  const ref = React.useRef<HTMLElement>(null);
  const api = React.useRef({
    aim: (_i: number | null, _x = 0, _y = 0) => {},
    pick: (_i: number) => {},
  });
  const [seen, setSeen] = React.useState(0);

  React.useEffect(() => {
    const el = ref.current;
    const pin = el?.firstElementChild as HTMLElement | null;
    if (!el || !pin) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const open: number[] = Array(count).fill(0);
    const written: Record<string, string> = {};
    let pos = 0;
    let picked: number | null = null; // by mouse or keyboard
    let aimed: number | null = null; // the same, before the mouse has stopped on it
    let mouse: [number, number] | null = null; // where it was when the page stopped
    let mouseMoved = false; // clearly, not a shaky hand
    let keepUntil = 0; // focus may scroll the page itself
    let far = 0;
    let timer = 0;
    let raf = 0;
    let before = 0;
    let lastY = window.scrollY;
    let rest = 1000; // ms since the page last moved
    let started = false;

    const write = (name: string, value: number) => {
      const text = value.toFixed(4);
      if (written[name] !== text) el.style.setProperty(name, (written[name] = text));
    };

    const tick = (now: number) => {
      raf = 0;
      const box = el.getBoundingClientRect();
      if (!box.height) return; // hidden below 900px
      const dt = before ? clamp(now - before, 1, 64) : 16;
      before = now;
      const y = window.scrollY;
      const moved = Math.abs(y - lastY) / dt > 0.04;
      lastY = y;
      rest = moved ? 0 : rest + dt;
      if (moved && now > keepUntil) {
        picked = aimed = mouse = null;
        mouseMoved = false;
      }

      const room = box.height - pin.offsetHeight; // scroll distance while pinned
      let at = Math.round(pos); // where it isn't pinned, the last picked tour stays open
      let enter = 1;
      if (room > 2) { // more than a border and rounding
        const u = clamp(clamp(-box.top / room, 0, 1) * (count - 1 + 2 * HOLD) - HOLD, 0, count - 1);
        const i = Math.floor(u);
        at = i + smooth(clamp((u - i - REST) / (1 - 2 * REST), 0, 1));
        enter = smooth(clamp((1 - box.top / pin.offsetHeight - 0.3) / 0.65, 0, 1));
      }
      const goal = picked ?? (rest > 90 ? Math.round(at) : at);
      const step = !started || still.matches ? 1 : 1 - Math.exp(-dt / (picked === null && rest === 0 ? 55 : 130));
      started = true;

      let busy = rest < 300;
      const follow = (from: number, to: number) => {
        if (Math.abs(to - from) < 0.002) return to;
        busy = true;
        return from + (to - from) * step;
      };
      for (let i = 0; i < count; i++) {
        open[i] = follow(open[i], Math.max(0, 1 - Math.abs(goal - i)) * (picked === null ? enter : 1));
        write(`--o${i}`, open[i]);
      }
      pos = follow(pos, goal);
      write('--pos', pos);
      write('--in', enter);
      const last = Math.ceil(Math.max(pos, goal));
      if (enter > 0 && last > far) {
        far = last;
        setSeen((s) => Math.max(s, last));
      }
      if (busy) wake();
      else before = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    api.current.pick = (i) => {
      window.clearTimeout(timer);
      setSeen(count);
      keepUntil = performance.now() + 300;
      picked = aimed = i;
      wake();
    };
    // A short stop, so a mouse on its way to another tour doesn't open all it crosses.
    api.current.aim = (i, x = 0, y = 0) => {
      if (i !== null && !mouseMoved) {
        mouse ??= [x, y];
        if (Math.hypot(x - mouse[0], y - mouse[1]) < 16) return;
        mouseMoved = true;
      }
      if (i === aimed) return;
      setSeen(count);
      window.clearTimeout(timer);
      aimed = i;
      timer = window.setTimeout(() => {
        picked = i;
        wake();
      }, 90);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [count]);

  return {
    ref,
    /** Number of the last tour the visitor got to; all of them after a mouse or keyboard pick. */
    seen,
    /** For the link of tour i. Move, not enter: tours also slide under a resting mouse. */
    item: (i: number) => ({
      onPointerMove: (e: React.PointerEvent) => {
        if (e.pointerType !== 'touch') api.current.aim(i, e.clientX, e.clientY);
      },
      onFocus: () => api.current.pick(i),
    }),
    /** For the box around the links. */
    leave: () => api.current.aim(null),
  };
}
