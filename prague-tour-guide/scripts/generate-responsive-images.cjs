#!/usr/bin/env node
/*
  Generate responsive AVIF + WebP variants of selected site images.

  Uses `ffmpeg` with SVT-AV1 (AVIF) and `cwebp` (WebP) — both from Homebrew, no
  npm dependencies needed. macOS `sips` only reads the dimensions: its AVIFs are
  cut into 512px tiles, and Chrome shows nothing when such a file has an odd
  width or height.

  Output:
    public/images/sized/<name>-<width>.avif|webp
    src/data/responsiveImages.json   (manifest read by <ResponsivePicture>)

  Usage:
    node scripts/generate-responsive-images.cjs           # generate missing variants
    node scripts/generate-responsive-images.cjs --force   # regenerate all

  Article photos (covers and every <img> in the article text) are found
  automatically; src/utils/articleImages.ts puts the variants into the text.
  To optimise another image, add it to IMAGES below and use
  <ResponsivePicture src="/images/..."> (src/components/site/ResponsivePicture.tsx).
*/
const { execFile, execSync } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const OUT_DIR = path.join(IMAGES_DIR, 'sized');
const MANIFEST = path.join(ROOT, 'src', 'data', 'responsiveImages.json');

const AVIF_CRF = 32; // with avif=1 (still picture): without it SVT-AV1 4.1 hung forever on some photos
const WEBP_QUALITY = 75;
const PARALLEL = 3; // files encoded at once; SVT-AV1 itself uses several cores
const DEFAULT_WIDTHS = [320, 640, 960, 1280];
// Photos that fill much of the screen on displays from 1600px up.
const LARGE_WIDTHS = [...DEFAULT_WIDTHS, 1920];

// Images on the homepage (both variants). Widths are capped at the original's width.
const IMAGES = [
  // Tour catalogue (src/data/tours.ts)
  { file: 'prague-castle.jpg' },
  { file: 'blog-jewish-quarter-2-min.jpg' },
  { file: 'blog-night-prague-min.jpg', widths: LARGE_WIDTHS },
  { file: 'blog-hidden-gems-min.jpg' },
  { file: 'prague-castle-cathedral.jpg' },
  { file: 'havel-tour.jpg' },
  // Guest gallery (Home GALLERY)
  { file: 'guest-tourguide.jpg', widths: LARGE_WIDTHS },
  { file: 'guest-night.jpeg', widths: LARGE_WIDTHS },
  { file: 'guest-food.jpeg', widths: LARGE_WIDTHS },
  { file: 'boat-vltava.jpg', widths: LARGE_WIDTHS },
  // Mobile + Duo homepage (src/components/home-mobile)
  { file: 'prague-castle-sunset-street-lamp-portrait-pixabay-original-name__zef51-prague-4031956_1920.jpg', widths: [480, 780, 1080, 1280] },
  { file: 'prague-castle-best.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'prague-old-town-square-tourist.jpg', widths: [480, 780, 1080, 1920] },
  { file: 'old-town-square-horse-carriage-dusk.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'couple-watching-vltava-prague-castle-cloudy-pixabay-original-name__tomasha73-bench-7227972_1920.jpg', widths: [480, 780, 1080, 1600, 1920] },
  { file: 'prague-thousands-towers-sunset.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'photo-guests-mala-strana.jpeg', widths: [480, 780, 1080] },
  // Desktop tours section (src/components/home-tours)
  { file: 'national-museum-prague-night-portrait-wikimedia-original-name__2026-National-Museum-Prague.jpg', widths: [480, 780, 1080, 1600, 1800] },
  // The same section in winter (Buehne.tsx)
  { file: 'prague-castle-st-vitus-snow-portrait-pexels-original-name__pexels-photo-30907355.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'old-town-square-astronomical-clock-christmas-tree-snow-pexels-original-name__pexels-photo-19099383.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'charles-bridge-statue-castle-snow-pexels-original-name__pexels-photo-15020781.jpg', widths: [480, 780, 1080, 1600, 2560] },
  { file: 'old-town-bridge-tower-snow-cropped-pexels-original-name__pexels-photo-18634907.jpg', widths: [480, 780, 1080, 1600, 2560] },
  // Christmas market offer beside the articles (src/components/blog/ArticleSide.tsx)
  { file: 'prague-weihnachtsmarkt-januar-ai.jpg', widths: [480, 800, 1344] },
  // Full-bleed quote band (HomeManifesto)
  { file: 'charles-bridge-morning-fog-statues-lamp-pixabay-original-name__wolfgang-1958-bridge-8325783_1920.jpg', widths: [640, 960, 1280, 1920] },
  // Full-bleed CTA / enquiry background (under a dark overlay)
  { file: 'charles-bridge-statue.jpg', widths: [640, 1280, 1920, 2560] },
];

// Photos of the articles: covers (also on the journal index) and photos in the text.
const ARTICLE_WIDTHS = [480, 960, 1600];
const listed = new Set(IMAGES.map((i) => i.file));
const addArticleImage = (file) => {
  if (listed.has(file)) return;
  listed.add(file);
  IMAGES.push({ file, widths: ARTICLE_WIDTHS });
};
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const articleSources = [
  read('src', 'utils', 'blogData.ts'),
  ...['journal', 'pages'].flatMap((dir) => fs.readdirSync(path.join(ROOT, 'content', dir)).filter((f) => f.endsWith('.json')).map((f) => read('content', dir, f))),
];
for (const text of articleSources) {
  for (const [, file] of text.matchAll(/^\s*"?(?:image|hero)"?: ['"]\/images\/([^'"]+)['"]/gm)) addArticleImage(file);
}
for (const text of [read('src', 'utils', 'blogTranslations.ts'), read('src', 'utils', 'journalGenerated.ts')]) {
  // sized/, thumbs/ and hero/ are already small versions.
  for (const [, file] of text.matchAll(/<img\b[^>]*?\bsrc=\\?"\/images\/(?!sized\/|thumbs\/|hero\/)([^"\\]+)/g)) addArticleImage(file);
}

const force = process.argv.includes('--force');

if (process.platform !== 'darwin') {
  console.log(
    'generate-responsive-images: skipped (requires macOS `sips`). Commit public/images/sized/ and src/data/responsiveImages.json, or run `npm run images` on a Mac before deploy.'
  );
  process.exit(0);
}

try {
  execSync('command -v cwebp', { stdio: 'ignore' });
} catch {
  console.log('generate-responsive-images: skipped (`cwebp` not found — `brew install webp`).');
  process.exit(0);
}

if (!execSync('ffmpeg -hide_banner -encoders 2>/dev/null || true', { encoding: 'utf8' }).includes('libsvtav1')) {
  console.log('generate-responsive-images: skipped (`ffmpeg` with SVT-AV1 not found — `brew install ffmpeg`).');
  process.exit(0);
}

const dimensions = (file) => {
  const info = execSync(`sips -g pixelWidth -g pixelHeight "${file}"`, { encoding: 'utf8' });
  return {
    w: parseInt(info.match(/pixelWidth:\s*(\d+)/)[1], 10),
    h: parseInt(info.match(/pixelHeight:\s*(\d+)/)[1], 10),
  };
};

const nameOf = (file) => path.basename(file, path.extname(file));

/** web/x.webp is a smaller copy of x.jpg: encode from the original, unless it is cropped differently. */
const originals = new Map(
  fs.readdirSync(IMAGES_DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => [nameOf(f), f])
);
function sourceOf(file) {
  const own = { file, name: nameOf(file), ...dimensions(path.join(IMAGES_DIR, file)) };
  const original = file.includes('/') && originals.get(own.name);
  if (!original) return own;
  const big = { file: original, name: own.name, ...dimensions(path.join(IMAGES_DIR, original)) };
  return Math.abs(big.w / big.h - own.w / own.h) < 0.02 ? big : { ...own, name: file.replace(/\.\w+$/, '').replace(/\//g, '-') };
}

const run = promisify(execFile);
/** Write under a temporary name first, so an interrupted run leaves no broken file behind. */
async function encode(out, command, args) {
  const ext = path.extname(out);
  const tmp = out.slice(0, -ext.length) + '.tmp' + ext;
  await run(command, [...args, tmp]);
  fs.renameSync(tmp, out);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const manifest = {};
  const jobs = new Map(); // by output file: two entries can share one original
  let skipped = 0;

  for (const { file, widths = DEFAULT_WIDTHS } of IMAGES) {
    if (!fs.existsSync(path.join(IMAGES_DIR, file))) {
      console.warn(`  ✗ ${file}: not found, skipped`);
      continue;
    }
    const { file: srcFile, name, w, h } = sourceOf(file);
    const src = path.join(IMAGES_DIR, srcFile);

    // Requested widths below the original, plus the original width if any was cut off.
    const targets = widths.filter((x) => x < w);
    if (targets.length < widths.length) targets.push(w);

    for (const width of targets) {
      const base = path.join(OUT_DIR, `${name}-${width}`);
      const add = (out, command, args) => {
        if (jobs.has(out)) return;
        if (!force && fs.existsSync(out)) skipped++;
        else jobs.set(out, () => encode(out, command, args));
      };
      add(`${base}.avif`, 'ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-vf', `scale=${width - (width % 2)}:-2:flags=lanczos,format=yuv420p`,
        '-frames:v', '1', '-c:v', 'libsvtav1', '-crf', String(AVIF_CRF), '-preset', '4', '-svtav1-params', 'avif=1']);
      add(`${base}.webp`, 'cwebp', ['-quiet', '-q', String(WEBP_QUALITY), '-metadata', 'none', '-resize', String(width), '0', src, '-o']);
    }

    manifest[`/images/${file}`] = { base: `/images/sized/${name}`, widths: targets, w, h };
  }

  const queue = [...jobs.values()];
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await job();
  }));

  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`generate-responsive-images: ${jobs.size} created, ${skipped} up to date → public/images/sized/`);
}

main().catch((error) => {
  console.error(error.stderr || error);
  process.exit(1);
});
