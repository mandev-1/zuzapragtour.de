import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { MOCK_CATALOG, mockVisitsRange, MOCK_AB_RESULTS, MOCK_REVIEW_INFO, MOCK_TOURS, MOCK_BOOKINGS, MOCK_ENQUIRIES } from './vite.mocks.mjs';
import { handleLeads } from './netlify/lib/leads.mjs';
import { getSession, handleAccounts, signIn } from './netlify/lib/accounts.mjs';
import { handleApi } from './netlify/lib/api.mjs';
import { fileStore } from './scripts/dev-store.mjs';

// Leads and accounts under plain `npm run dev`: files in the gitignored .netlify/.
const leadStore = fileStore(path.resolve(process.cwd(), '.netlify/leads-dev.json'));
const accountStore = fileStore(path.resolve(process.cwd(), '.netlify/accounts-dev.json'));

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
      server.middlewares.use(async (req, res, next) => {
        const parsed = new URL(req.url || '/', 'http://localhost');
        const url = parsed.pathname;
        const isApi = /^\/api\/v1(\/|$)/.test(url);
        if (!isApi && !url.startsWith('/.netlify/functions/')) return next();

        const secret = env.SESSION_SECRET || fallbackSecret;
        const expected = env.ADMIN_PASSWORD || '';
        const sendJson = (status: number, body: unknown, cookie?: string) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          if (cookie) res.setHeader('Set-Cookie', cookie);
          res.end(JSON.stringify(body));
        };
        const readJson = async (): Promise<any> => {
          let raw = '';
          req.setEncoding('utf8');
          for await (const chunk of req) raw += chunk;
          try { return JSON.parse(raw || '{}'); } catch { return null; }
        };
        if (isApi) {
          const out = await handleApi({
            method: req.method, path: url, query: Object.fromEntries(parsed.searchParams), authorization: req.headers.authorization,
            body: req.method === 'POST' || req.method === 'PATCH' ? await readJson() : null,
          }, { accounts: accountStore, leads: leadStore });
          return sendJson(out.status, out.body);
        }
        const session = await getSession(req.headers.cookie, secret, accountStore);

        if (url === '/.netlify/functions/session') {
          return sendJson(200, session ? { authed: true, ...session } : { authed: false });
        }

        if (url === '/.netlify/functions/logout') {
          return sendJson(200, { ok: true }, `${cookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
        }

        if (url === '/.netlify/functions/login') {
          if (req.method !== 'POST') return sendJson(405, { error: 'Method Not Allowed' });
          if (!expected) {
            return sendJson(500, { error: 'Lokální heslo není nastaveno (ADMIN_PASSWORD v .env.local).' });
          }

          const body = (await readJson()) || {};
          const ok = await signIn(body, { secret, adminPassword: expected, store: accountStore });
          if (!ok) return sendJson(401, { error: 'Nesprávné jméno nebo heslo.' });
          const age = body.remember === false ? '' : `; Max-Age=${maxAge}`;
          return sendJson(200, { ok: true, user: ok.user, role: ok.role }, `${cookieName}=${ok.token}; HttpOnly; SameSite=Strict; Path=/${age}`);
        }

        if (!useMocks) return next();
        if (!session) return sendJson(401, { error: 'Nepřihlášeno.' });
        const body = req.method === 'POST' || req.method === 'PATCH' ? await readJson() : null;

        if (url === '/.netlify/functions/leads') {
          const out = await handleLeads({ method: req.method, query: Object.fromEntries(parsed.searchParams), body, session }, leadStore);
          return sendJson(out.status, { ...out.body, local: true });
        }
        if (url === '/.netlify/functions/accounts') {
          const out = await handleAccounts({ method: req.method, body, session }, accountStore);
          return sendJson(out.status, out.body);
        }
        if (url === '/.netlify/functions/enquiries') return sendJson(200, { configured: true, sample: true, enquiries: MOCK_ENQUIRIES });
        if (session.role !== 'admin') return sendJson(401, { error: 'Nepřihlášeno.' });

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
