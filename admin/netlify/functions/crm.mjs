// /.netlify/functions/crm — contacts of the "Klienti" module, auth-gated.
//   GET                      → { contacts, dismissed }
//   POST { contact }         → create or replace one contact
//   POST { dismiss: <id> }   → hide a form submission from the inbox
//   DELETE ?id=<contact id>
// Data: Netlify Blobs store `crm` of the admin site. Logic: ../lib/crm.mjs.
import { getStore } from '@netlify/blobs';
import { verify } from '../lib/auth.mjs';
import { handleCrm } from '../lib/crm.mjs';

export default async (req) => {
  if (!verify(req.headers.get('cookie'), process.env.SESSION_SECRET)) {
    return Response.json({ error: 'Nepřihlášeno.' }, { status: 401 });
  }
  let body = null;
  if (req.method === 'POST') {
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: 'Neplatná data.' }, { status: 400 });
    }
  }
  try {
    const blobs = getStore({ name: 'crm', consistency: 'strong' });
    const store = {
      keys: async (prefix) => (await blobs.list({ prefix })).blobs.map((b) => b.key),
      get: (key) => blobs.get(key, { type: 'json' }),
      set: (key, value) => blobs.setJSON(key, value),
      del: (key) => blobs.delete(key),
    };
    const query = Object.fromEntries(new URL(req.url).searchParams);
    const res = await handleCrm({ method: req.method, query, body }, store);
    return Response.json(res.body, { status: res.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Úložiště kontaktů neodpovídá.' }, { status: 502 });
  }
};
