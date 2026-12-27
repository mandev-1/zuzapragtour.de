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
 * The section's first child is the part that stays on screen. While the mouse moves over the
 * photo of the open tour it has data-held="photo", over the ticket data-held="ticket".
 * photoAside: the photo is to the right of the list, so a mouse on its way there opens no other tour.
 */
export function useScrollStory(count: number, { photoAside = false } = {}) {
  const ref = React.useRef<HTMLElement>(null);
  const api = React.useRef({
    aim: (_i: number | null, _x = 0, _y = 0) => {},
    drop: () => {},
    pick: (_i: number) => {},
    hold: (_e: React.PointerEvent | null) => {},
  });
  const [seen, setSeen] = React.useState(0);
  const [now, setNow] = React.useState(0);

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
    let last: [number, number] = [0, 0]; // where it was a move ago
    let way: [number, number] = [0, 0]; // where it is heading: the last moves, the latest count most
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
        pin.removeAttribute('data-held');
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
      setNow(Math.round(pos));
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
    const movedTo = (x: number, y: number) => {
      if (!mouse) {
        mouse = last = [x, y];
        way = [0, 0];
      }
      way = [0.7 * way[0] + x - last[0], 0.7 * way[1] + y - last[1]];
      last = [x, y];
      mouseMoved ||= Math.hypot(x - mouse[0], y - mouse[1]) >= 16;
      return mouseMoved;
    };
    // A short stop, so a mouse on its way to another tour doesn't open all it crosses.
    // On its way to the photo it opens none: the wait starts again with every move.
    api.current.aim = (i, x = 0, y = 0) => {
      if (i !== null && !movedTo(x, y)) return;
      const passing = photoAside && way[0] > Math.abs(way[1]);
      if (i === aimed && (i === picked || !passing)) return;
      setSeen(count);
      window.clearTimeout(timer);
      aimed = i;
      timer = window.setTimeout(() => {
        picked = i;
        wake();
      }, 90);
    };
    api.current.drop = () => {
      window.clearTimeout(timer);
      aimed = picked;
    };
    // The light on the photo and the ticket go with the mouse: --mx, --my in px from the corner
    // of the stage, --nx, --ny from the middle of the photo, -1 … 1.
    api.current.hold = (e) => {
      if (!e) return pin.removeAttribute('data-held');
      const stage = pin.getBoundingClientRect();
      const photo = e.currentTarget.getBoundingClientRect();
      pin.style.setProperty('--mx', `${Math.round(e.clientX - stage.left)}px`);
      pin.style.setProperty('--my', `${Math.round(e.clientY - stage.top)}px`);
      pin.style.setProperty('--nx', (((e.clientX - photo.left) / photo.width) * 2 - 1).toFixed(3));
      pin.style.setProperty('--ny', (((e.clientY - photo.top) / photo.height) * 2 - 1).toFixed(3));
      if (movedTo(e.clientX, e.clientY)) pin.dataset.held = (e.target as Element).closest('.stage-ticket') ? 'ticket' : 'photo';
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
  }, [count, photoAside]);

  return {
    ref,
    /** Number of the last tour the visitor got to; all of them after a mouse or keyboard pick. */
    seen,
    /** Number of the tour that is open, or nearest to it. */
    now,
    /** For the link of tour i. Move, not enter: tours also slide under a resting mouse. */
    item: (i: number) => ({
      onPointerMove: (e: React.PointerEvent) => {
        if (e.pointerType !== 'touch') api.current.aim(i, e.clientX, e.clientY);
      },
      onPointerLeave: () => api.current.drop(),
      onFocus: () => api.current.pick(i),
    }),
    /** For the link over the photo of the open tour. */
    photo: {
      onPointerMove: (e: React.PointerEvent) => {
        if (e.pointerType !== 'touch') api.current.hold(e);
      },
      onPointerLeave: () => api.current.hold(null),
    },
    /** For the box around the links. Without it the picked tour stays open until the page scrolls. */
    leave: () => api.current.aim(null),
  };
}
