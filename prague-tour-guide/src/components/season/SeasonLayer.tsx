'use client';

/**
 * Weather over the first screen: in winter a few calm snowflakes on the homepage,
 * in summer drifting golden light on every page and in the mobile menu. It
 * scrolls away with the page, so nothing moves over longer texts, and it stops
 * when out of sight. Off for visitors who prefer reduced motion.
 */

import React from 'react';
import { usePathname } from 'next/navigation';
import { currentSeason, type Season } from '../../config/season';
import { onReturn } from '../../plan';

/** `null` while prerendering and hydrating. */
export function useSeason(): Season | null {
  return React.useSyncExternalStore<Season | null>(onReturn, currentSeason, () => null);
}

function sprite(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.translate(size / 2, size / 2);
  draw(ctx);
  return c;
}

function glow(stops: [number, string][]) {
  return sprite(64, (ctx) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(-32, -32, 64, 64);
  });
}

/* A touch of blue: pure white would vanish on the cream pages. */
const softFlake = () => glow([[0, 'rgba(232,239,250,1)'], [0.4, 'rgba(218,228,245,0.9)'], [0.72, 'rgba(190,204,230,0.35)'], [1, 'rgba(180,196,224,0)']]);
const lightMote = () => glow([[0, 'rgba(255,236,178,1)'], [0.22, 'rgba(246,200,104,0.75)'], [0.55, 'rgba(226,166,62,0.24)'], [1, 'rgba(226,166,62,0)']]);
const crystal = () =>
  sprite(96, (ctx) => {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(70,92,132,0.75)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -38);
      for (const [at, reach] of [[-15, 8], [-26, 10]]) {
        ctx.moveTo(-reach, at - reach * 0.8);
        ctx.lineTo(0, at);
        ctx.lineTo(reach, at - reach * 0.8);
      }
      ctx.rotate(Math.PI / 3);
    }
    ctx.stroke();
  });

/** Draws the summer light everywhere, but snow only on the homepage and only with `snow`. */
export function SeasonLayer({ className, snow: withSnow = false }: { className: string; snow?: boolean }) {
  const today = useSeason();
  const home = usePathname() === '/';
  const season = today === 'winter' && !(withSnow && home) ? null : today;
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!season || !canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const snow = season === 'winter';
    const soft = snow ? softFlake() : lightMote();
    const star = snow ? crystal() : null;
    // x and y in 0–1, so a resize or rotation needs no new particles.
    const particles = Array.from({ length: 90 }, (_, i) => {
      const near = Math.random() ** 1.6;
      const isStar = snow && i % 4 === 0;
      return {
        x: Math.random(),
        y: Math.random(),
        image: isStar ? star! : soft,
        size: snow ? (isStar ? 10 + near * 6 : 4 + near * 6) : 9 + near * 25,
        speed: snow ? 9 + near * 16 : -(5 + near * 12),
        sway: 8 + near * 20,
        pace: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        spin: isStar ? (Math.random() - 0.5) * 0.7 : 0,
        alpha: snow ? 0.4 + near * 0.25 : 0.5 + Math.random() * 0.45,
      };
    });

    let w = 0;
    let h = 0;
    let count = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      count = Math.min(particles.length, Math.round((w * h) / (snow ? 42000 : 13000)));
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y += (p.speed * dt) / h;
        if (p.y > 1.04 || p.y < -0.04) {
          p.y = p.y > 1 ? -0.04 : 1.04;
          p.x = Math.random();
        }
        const swing = Math.sin(t * p.pace + p.phase);
        ctx.globalAlpha = snow ? p.alpha : p.alpha * (0.55 + 0.45 * Math.sin(t * p.pace * 1.7 + p.phase * 3));
        ctx.save();
        ctx.translate(p.x * w + swing * p.sway, p.y * h);
        if (p.spin) ctx.rotate(t * p.spin + p.phase);
        ctx.drawImage(p.image, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
      frame = requestAnimationFrame(tick);
    };

    const sized = new ResizeObserver(resize);
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
    };
  }, [season]);

  if (!season) return null;
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none animate-fade-in ${className}`} />;
}
