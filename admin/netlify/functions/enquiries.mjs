// GET /.netlify/functions/enquiries — admin and lead_agent. The latest submissions of the
// public site's `contact` and `booking` forms (Netlify Forms), for the inbox in
// "Klienti". IP address, user agent and referrer are dropped here.
//
// Needs FORMS_API_TOKEN (Netlify → User settings → Applications → Personal
// access token) on the admin site; optional PUBLIC_SITE_ID (defaults to the
// public domain, which the Netlify API accepts as a site id).
import { getSession } from '../lib/accounts.mjs';
import { blobStore } from '../lib/blobs.mjs';

const FORMS = new Set(['contact', 'booking']);
const json = (obj, status = 200) => Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (req) => {
  const store = { get: (key) => blobStore('accounts').get(key) };
  const session = await getSession(req.headers.get('cookie'), process.env.SESSION_SECRET, store).catch(() => null);
  if (!session) return json({ error: 'Nepřihlášeno.' }, 401);
  const token = process.env.FORMS_API_TOKEN;
  if (!token) return json({ configured: false, enquiries: [] });

  const site = encodeURIComponent(process.env.PUBLIC_SITE_ID || 'zuzapragtour.de');
  try {
    const r = await fetch(`https://api.netlify.com/api/v1/sites/${site}/submissions?per_page=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return json({ error: r.status === 401 ? 'FORMS_API_TOKEN neplatí nebo vypršel.' : `Netlify Forms odpovídá ${r.status}.` }, 502);
    const enquiries = (await r.json())
      .filter((s) => FORMS.has(s.form_name))
      .map((s) => {
        const d = s.data || {};
        const t = (v) => (typeof v === 'string' ? v.trim() : '');
        return { id: String(s.id), at: s.created_at, form: s.form_name, name: t(d.name), email: t(d.email), phone: t(d.phone), tour: t(d.tour), date: t(d.date), message: t(d.message) };
      });
    return json({ configured: true, enquiries });
  } catch {
    return json({ error: 'Netlify Forms neodpovídá.' }, 502);
  }
};
