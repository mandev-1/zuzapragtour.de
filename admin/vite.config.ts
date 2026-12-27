import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { MOCK_CATALOG, mockVisitsRange, MOCK_AB_RESULTS, MOCK_REVIEW_INFO, MOCK_TOURS, MOCK_BOOKINGS, MOCK_ENQUIRIES } from './vite.mocks.mjs';
import { handleCrm } from './netlify/lib/crm.mjs';

// Contacts under plain `npm run dev`: one JSON file in the gitignored .netlify/.
const CRM_FILE = path.resolve(process.cwd(), '.netlify/crm-dev.json');
const readCrm = (): Record<string, unknown> => (fs.existsSync(CRM_FILE) ? JSON.parse(fs.readFileSync(CRM_FILE, 'utf8')) : {});
const writeCrm = (data: Record<string, unknown>) => {
  fs.mkdirSync(path.dirname(CRM_FILE), { recursive: true });
  fs.writeFileSync(CRM_FILE, JSON.stringify(data, null, 2));
};
const crmFileStore = {
  keys: async (prefix: string) => Object.keys(readCrm()).filter((k) => k.startsWith(prefix)),
  get: async (key: string) => readCrm()[key],
  set: async (key: string, value: unknown) => writeCrm({ ...readCrm(), [key]: value }),
  del: async (key: string) => { const { [key]: _gone, ...rest } = readCrm(); writeCrm(rest); },
};

// Dev-only middleware for the auth (and optional mock analytics) Netlify
// Functions so login and UI charts work on plain `npm run dev` (without
// installing Netlify CLI). Reads ADMIN_PASSWORD and SESSION_SECRET from
// .env.local (gitignored) on the server side only and is never included in
// production builds.
function localAuthPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');
  const cookieName = 'zpt_admin';
  const maxAge = 60 * 60 * 12;
  const fallbackSecret = crypto.randomBytes(32).toString('hex');
  const useMocks = env.USE_MOCKS !== '0';

  return {
    name: 'local-admin-auth',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const parsed = new URL(req.url || '/', 'http://localhost');
        const url = parsed.pathname;
        if (!url.startsWith('/.netlify/functions/')) return next();

        const secret = env.SESSION_SECRET || fallbackSecret;
        const expected = env.ADMIN_PASSWORD || '';
        const sign = (exp: number) =>
          crypto.createHmac('sha256', secret).update(String(exp)).digest('hex');
        const sendJson = (status: number, body: unknown, cookie?: string) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          if (cookie) res.setHeader('Set-Cookie', cookie);
          res.end(JSON.stringify(body));
        };
        const isAuthed = () => {
          const match = String(req.headers.cookie || '').match(new RegExp(`${cookieName}=([^;]+)`));
          if (!match) return false;
          const [expStr, mac] = match[1].split('.');
          const exp = Number(expStr);
          if (!exp || !mac || exp < Date.now()) return false;
          const a = Buffer.from(mac);
          const b = Buffer.from(sign(exp));
          return a.length === b.length && crypto.timingSafeEqual(a, b);
        };

        if (url === '/.netlify/functions/session') {
          return sendJson(200, { authed: isAuthed() });
        }

        if (url === '/.netlify/functions/logout') {
          return sendJson(200, { ok: true }, `${cookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
        }

        if (url === '/.netlify/functions/login') {
          if (req.method !== 'POST') return sendJson(405, { error: 'Method Not Allowed' });
          if (!expected) {
            return sendJson(500, { error: 'Lokální heslo není nastaveno (ADMIN_PASSWORD v .env.local).' });
          }

          let raw = '';
          req.on('data', (chunk) => { raw += chunk; });
          req.on('end', () => {
            let password = '';
            let remember = true;
            try {
              const body = JSON.parse(raw || '{}');
              password = String(body.password || '');
              if (typeof body.remember === 'boolean') remember = body.remember;
            } catch {
              /* ignore */
            }
            const a = Buffer.from(password);
            const b = Buffer.from(expected);
            if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
              return sendJson(401, { error: 'Nesprávné heslo.' });
            }
            const exp = Date.now() + maxAge * 1000;
            const token = `${exp}.${sign(exp)}`;
            const age = remember ? `; Max-Age=${maxAge}` : '';
            return sendJson(200, { ok: true }, `${cookieName}=${token}; HttpOnly; SameSite=Strict; Path=/${age}`);
          });
          return;
        }

        if (!useMocks) return next();
        if (!isAuthed()) return sendJson(401, { error: 'Nepřihlášeno.' });

        if (url === '/.netlify/functions/visits') {
          if (parsed.searchParams.get('catalog')) return sendJson(200, MOCK_CATALOG);
          const today = new Date().toISOString().slice(0, 10);
          const from = parsed.searchParams.get('from') || today;
          const to = parsed.searchParams.get('to') || today;
          return sendJson(200, mockVisitsRange(from, to));
        }
        if (url === '/.netlify/functions/ab-results') return sendJson(200, MOCK_AB_RESULTS);
        if (url === '/.netlify/functions/review-info') return sendJson(200, MOCK_REVIEW_INFO);
        if (url === '/.netlify/functions/bookings') return sendJson(200, { bookings: MOCK_BOOKINGS });
        if (url === '/.netlify/functions/enquiries') return sendJson(200, { configured: true, sample: true, enquiries: MOCK_ENQUIRIES });
        if (url === '/.netlify/functions/crm') {
          let raw = '';
          req.setEncoding('utf8');
          req.on('data', (chunk) => { raw += chunk; });
          req.on('end', async () => {
            try {
              const out = await handleCrm(
                { method: req.method, query: Object.fromEntries(parsed.searchParams), body: raw ? JSON.parse(raw) : null },
                crmFileStore,
              );
              sendJson(out.status, { ...out.body, local: true });
            } catch {
              sendJson(500, { error: 'Lokální úložiště kontaktů selhalo.' });
            }
          });
          return;
        }
        if (url === '/.netlify/functions/list-tours') return sendJson(200, { tours: MOCK_TOURS });
        if (url === '/.netlify/functions/list-images') {
          const imgDir = path.resolve(process.cwd(), 'public/assets/images');
          const images = fs.existsSync(imgDir)
            ? fs.readdirSync(imgDir)
                .filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f))
                .map((name) => ({ path: `/images/${name}`, name, size: fs.statSync(path.join(imgDir, name)).size }))
            : [];
          return sendJson(200, { images });
        }
        if (url === '/.netlify/functions/get-image') {
          const file = path.basename(parsed.searchParams.get('file') || '');
          const full = path.resolve(process.cwd(), 'public/assets/images', file);
          if (!file || !fs.existsSync(full)) return sendJson(404, { error: 'Obrázek nenalezen.' });
          const ext = path.extname(file).toLowerCase();
          const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
          res.statusCode = 200;
          res.setHeader('Content-Type', mime);
          fs.createReadStream(full).pipe(res);
          return;
        }
        return next();
      });
    },
  };
}

// Admin SPA with client-side URL routes (src/lib/route.ts). Vite's dev server
// falls back to index.html for unknown paths by itself. Netlify only rewrites
// the app's own route prefixes (admin/netlify.toml), never a catch-all `/*`:
// `netlify dev` would apply that to Vite's module requests too → blank page.
//
// For local dev with full persistence/analytics functions, run:
//   ADMIN_PASSWORD=test SESSION_SECRET=dev-secret npx netlify dev   → :8888
export default defineConfig(({ mode }) => ({
  plugins: [react(), localAuthPlugin(mode)],
  build: { outDir: 'dist', sourcemap: false },
  server: { port: 5174 },
}));
