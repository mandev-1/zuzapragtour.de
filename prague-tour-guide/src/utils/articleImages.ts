// Article photos in the right size: wraps every <img> of an article's HTML in a
// <picture> with the AVIF/WebP versions from /images/sized (made by
// scripts/generate-responsive-images.cjs). Photos without them stay as they are.
import manifest from '../data/responsiveImages.json';

type Entry = { base: string; widths: number[]; w: number; h: number };
const byFile = manifest as Record<string, Entry>;
const byBase = Object.fromEntries(Object.values(byFile).map((e) => [e.base, e]));

/** Some older articles name one of the sized versions directly. */
const entryOf = (src: string): Entry | undefined => byFile[src] ?? byBase[src.replace(/-\d+\.(?:webp|avif)$/, '')];

/** `object-fit: cover` paints a photo wider than its box when the box is narrower in shape. */
const overflow = (entry: Entry | undefined, boxRatio: number) =>
  entry ? Math.max(1, entry.w / entry.h / boxRatio) : 1;

const scaled = (sizes: string, factor: number) =>
  factor < 1.02 ? sizes : sizes.split(', ').map((s) => s.replace(/(\S+)$/, `calc($1 * ${factor.toFixed(2)})`)).join(', ');

/** `sizes` for an article cover, shown in a 3:2 box. */
export const coverSizes = (src: string, sizes: string) => scaled(sizes, overflow(byFile[src], 1.5));

export function responsiveHtml(html: string): string {
  return html.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g, (tag, src: string, at: number) => {
    const entry = entryOf(src);
    if (!entry) return tag;
    const before = html.slice(Math.max(0, at - 400), at);
    const figure = before.slice(Math.max(before.lastIndexOf('<figure'), before.lastIndexOf('<div'), 0));
    const crop = before.match(/aspect-ratio:\s*([\d.]+)\s*\/\s*([\d.]+)[^<>]*>\s*$/);
    const box = figure.includes('--side')
      ? '(min-width: 400px) 360px, 90vw'
      : '(min-width: 740px) 700px, 95vw';
    const sizes = scaled(box, crop ? overflow(entry, Number(crop[1]) / Number(crop[2])) : 1);
    const source = (ext: string) =>
      `<source type="image/${ext}" sizes="${sizes}" srcset="${entry.widths.map((w) => `${entry.base}-${w}.${ext} ${w}w`).join(', ')}">`;
    return `<picture>${source('avif')}${source('webp')}${tag}</picture>`;
  });
}
