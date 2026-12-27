// /.netlify/functions/leads — enquiries of the "Klienti" module, for the admin
// and the lead_agent role. Rules and permissions: ../lib/leads.mjs.
//   GET                                   → { leads (without messages), handled }
//   GET ?id=                              → { lead }
//   GET ?export=csv                       → { csv }              admin only
//   POST { lead }                         → { lead, created }    idempotent by source + externalId
//   POST ?id= { note }                    → { lead }
//   PATCH ?id= { version, changes, reason } → { lead }, or 409 with the current one
//   POST { dismiss } · DELETE ?id=        admin only
import { getSession } from '../lib/accounts.mjs';
import { blobStore, readBody, reply } from '../lib/blobs.mjs';
import { handleLeads } from '../lib/leads.mjs';

export default async (req) => {
  try {
    const session = await getSession(req.headers.get('cookie'), process.env.SESSION_SECRET, blobStore('accounts'));
    if (!session) return reply({ status: 401, body: { error: 'Nepřihlášeno.' } });
    const body = req.method === 'GET' || req.method === 'DELETE' ? null : await readBody(req);
    const query = Object.fromEntries(new URL(req.url).searchParams);
    return reply(await handleLeads({ method: req.method, query, body, session }, blobStore('leads')));
  } catch (e) {
    console.error('leads', req.method, e?.name); // no guest data in logs
    return reply({ status: 502, body: { error: 'Úložiště poptávek neodpovídá. Nic se neuložilo.' } });
  }
};
