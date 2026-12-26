---
type: chore
scope: dev
commit: pridat lokalni dev prihlaseni a mock analytiku
---

<!-- tech -->
Added dev-only `localAuthPlugin` in `vite.config.ts` (`apply: 'serve'`) handling `/.netlify/functions/{session,login,logout}` using `ADMIN_PASSWORD` / `SESSION_SECRET` from gitignored `.env.local` (also added `.env` and `.env*.local` to `.gitignore`), plus optional deterministic mock responses for `visits`, `ab-results`, `review-info`, `list-tours`, `list-images`, and local `get-image` from `vite.mocks.mjs` / `public/assets/images` (disable with `USE_MOCKS=0`). Production builds and Netlify Functions are unaffected.
