// Enquiries ("leads") behind /.netlify/functions/leads, independent of storage
// (Netlify Blobs in production, a file under `npm run dev`). Every permission
// is enforced here; the UI only hides what would be refused.
//
// Keys:
//   lead/<uuid>                 the record with its append-only timeline
//   ext/<source>/<externalId>   { id } — makes repeated imports idempotent;
//                               { deleted: true } once the admin deletes the lead
//   dismissed/<externalId>      form submission hidden from the inbox
//   audit/<time>-<uuid>         { at, author, via?, action, leadId, fields } — no values
import crypto from 'node:crypto';

export const STATUSES = ['new', 'in_review', 'contacted', 'awaiting_client', 'quote_sent', 'confirmed', 'completed', 'declined', 'cancelled'];
const AGENT_STATUSES = new Set(['new', 'in_review', 'contacted', 'awaiting_client', 'quote_sent', 'declined', 'cancelled']);
/** Binding facts: only Martin or Zuzana (admin) may set them. */
const MONEY = ['guideFee', 'ticketAdult', 'ticketMinor', 'extraCost', 'quoteAmount'];
const ADMIN_FIELDS = new Set(['confirmedDateTime', 'guide', 'durationMinutes', 'currency', 'extraLabel', ...MONEY]);
const SOURCES = ['web', 'email', 'manual'];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const BAD = Symbol('bad');
const empty = (v) => v === null || v === undefined || v === '';
const text = (max) => (v) => (empty(v) ? null : typeof v === 'string' && v.length <= max ? v.trim() || null : BAD);
const oneOf = (list) => (v) => (empty(v) ? null : list.includes(v) ? v : BAD);
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
const day = (v) => (empty(v) ? null : isDay(v) ? v : BAD);
const localTime = (v) => (empty(v) ? null : typeof v === 'string' && /T([01]\d|2[0-3]):[0-5]\d$/.test(v) && v.length === 16 && isDay(v.slice(0, 10)) ? v : BAD);
const count = (v) => (empty(v) ? null : Number.isInteger(v) && v >= 0 && v <= 999 ? v : BAD);
const amount = (v) => (empty(v) ? null : typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e7 ? Math.round(v * 100) / 100 : BAD);
const length = (v) => (empty(v) ? null : Number.isInteger(v) && v >= 15 && v <= 1440 ? v : BAD);
const email = (v) => { const t = text(200)(v); return typeof t === 'string' ? (/^\S+@\S+$/.test(t) ? t.toLowerCase() : BAD) : t; };

/** Fields that can change later. Unknown is always null, never a guess. */
const EDITABLE = {
  contactName: text(200), contactEmail: email, contactPhone: text(60), organization: text(200), language: oneOf(['de', 'en', 'cs']),
  preferredDateFrom: day, preferredDateTo: day, confirmedDateTime: localTime, tourType: text(200),
  groupAdults: count, groupMinors: count, groupTotal: count, requirements: text(3000),
  status: (v) => (STATUSES.includes(v) ? v : BAD),
  waitingOn: oneOf(['us', 'client']), assignedTo: oneOf(['Martin', 'Zuzana']), lastContactAt: day, nextFollowUpAt: day, nextAction: text(500),
  sourceReference: text(500), guide: text(100), durationMinutes: length,
  guideFee: amount, ticketAdult: amount, ticketMinor: amount, extraLabel: text(200), extraCost: amount, quoteAmount: amount, currency: oneOf(['EUR', 'CZK']),
  duplicateOf: (v) => (empty(v) ? null : UUID.test(v) ? v : BAD),
};
/** Records saved before a field existed read as null, like any unknown value. */
const BLANK = Object.fromEntries(Object.keys(EDITABLE).map((k) => [k, null]));

/** Where the enquiry came from and what the guest wrote: set once, never edited. */
const ON_CREATE = {
  source: (v) => (SOURCES.includes(v) ? v : BAD), externalId: text(300), message: text(20000),
  receivedAt: (v) => (empty(v) ? new Date().toISOString() : typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : BAD),
};

const fail = (status, error, extra) => ({ status, body: { error, ...extra } });
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function readFields(input, allowed) {
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    if (!own(allowed, k)) return { error: fail(400, `Pole ${k} nejde nastavit.`) };
    const clean = allowed[k](v);
    if (clean === BAD) return { error: fail(400, `Pole ${k} má neplatnou hodnotu.`, { field: k }) };
    out[k] = clean;
  }
  return { out };
}

/** Rules across fields, checked on the record as it would be saved. */
function checkWhole(l) {
  if (!l.contactName && !l.contactEmail && !l.contactPhone) return fail(400, 'Vyplň aspoň jméno, e-mail nebo telefon.');
  if (l.preferredDateTo && (!l.preferredDateFrom || l.preferredDateTo < l.preferredDateFrom)) return fail(400, 'Konec požadovaného termínu je dřív než začátek.', { field: 'preferredDateTo' });
  if (l.status === 'confirmed' && !l.confirmedDateTime) return fail(400, 'Potvrzená poptávka potřebuje potvrzený termín.', { field: 'confirmedDateTime' });
  if (!l.currency && MONEY.some((k) => l[k] !== null)) return fail(400, 'K ceně vyber měnu.', { field: 'currency' });
  return null;
}

function checkRole(session, changes, before) {
  if (session.role === 'admin') return null;
  for (const k of Object.keys(changes)) {
    if (ADMIN_FIELDS.has(k)) return fail(403, 'Potvrzený termín, průvodce a cenu mění jen Martin nebo Zuzana.', { field: k });
  }
  if (own(changes, 'status') && (!AGENT_STATUSES.has(changes.status) || ['confirmed', 'completed'].includes(before?.status))) {
    return fail(403, 'Potvrzení a dokončení mění jen Martin nebo Zuzana.', { field: 'status' });
  }
  return null;
}

const summary = ({ message, requirements, events, ...rest }) => rest;
const event = (session, type, more) => ({ id: crypto.randomUUID(), at: new Date().toISOString(), author: session.user, ...(session.via ? { via: session.via } : {}), type, ...more });

function toCsv(leads) {
  const cols = ['receivedAt', 'status', 'contactName', 'contactEmail', 'contactPhone', 'organization', 'language', 'tourType', 'preferredDateFrom', 'preferredDateTo', 'confirmedDateTime', 'guide', 'durationMinutes', 'groupAdults', 'groupMinors', 'groupTotal', 'waitingOn', 'assignedTo', 'nextAction', 'nextFollowUpAt', 'lastContactAt', 'guideFee', 'ticketAdult', 'ticketMinor', 'extraLabel', 'extraCost', 'quoteAmount', 'currency', 'source', 'id'];
  const esc = (x) => {
    let s = String(x ?? '');
    // Guests write some of these: a leading = + - @ must not run as a formula in Excel.
    if (/^[=@\t-]/.test(s) || /^\+(?![\d ()/-]+$)/.test(s)) s = "'" + s;
    return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return '\ufeff' + [cols, ...leads.map((l) => cols.map((c) => l[c]))].map((r) => r.map(esc).join(';')).join('\r\n');
}

export async function handleLeads({ method, query = {}, body, session }, raw) {
  const store = {
    ...raw,
    get: async (key) => {
      const r = await raw.get(key);
      return r && key.startsWith('lead/') ? { ...r, data: { ...BLANK, ...r.data } } : r;
    },
  };
  if (!session) return fail(401, 'Nepřihlášeno.');
  const isAdmin = session.role === 'admin';
  if (!isAdmin && session.role !== 'lead_agent') return fail(403, 'Nemáš oprávnění.');
  const audit = (action, leadId, fields = []) => {
    const at = new Date().toISOString();
    return store.put(`audit/${at}-${crypto.randomUUID()}`, { at, author: session.user, ...(session.via ? { via: session.via } : {}), action, leadId, fields });
  };
  const all = async () => (await Promise.all((await store.list('lead/')).map((k) => store.get(k)))).filter(Boolean).map((r) => r.data);
  const id = query.id;
  if (id !== undefined && !UUID.test(id)) return fail(404, 'Poptávka neexistuje.');

  if (method === 'GET') {
    if (id) {
      const found = await store.get(`lead/${id}`);
      return found ? { status: 200, body: { lead: found.data } } : fail(404, 'Poptávka neexistuje.');
    }
    if (query.export) {
      if (!isAdmin) return fail(403, 'Hromadný export je jen pro správce.');
      const leads = await all();
      await audit('lead.export', null);
      return { status: 200, body: { csv: toCsv(leads) } };
    }
    const [leads, ext, dismissed] = await Promise.all([all(), store.list('ext/web/'), store.list('dismissed/')]);
    const tail = (k, p) => decodeURIComponent(k.slice(p.length));
    return { status: 200, body: { leads: leads.map(summary), handled: [...ext.map((k) => tail(k, 'ext/web/')), ...dismissed.map((k) => tail(k, 'dismissed/'))] } };
  }

  if (method === 'DELETE') {
    if (!isAdmin) return fail(403, 'Mazat smí jen správce.');
    const found = id && (await store.get(`lead/${id}`));
    if (!found) return fail(404, 'Poptávka neexistuje.');
    const { source, externalId } = found.data;
    if (externalId) await store.put(`ext/${source}/${encodeURIComponent(externalId)}`, { deleted: true });
    await store.del(`lead/${id}`);
    await audit('lead.delete', id);
    return { status: 200, body: { ok: true } };
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'Neplatná data.');

  if (method === 'POST' && !id) {
    if (own(body, 'dismiss')) {
      if (!isAdmin) return fail(403, 'Skrýt poptávku smí jen správce.');
      if (typeof body.dismiss !== 'string' || !body.dismiss || body.dismiss.length > 300) return fail(400, 'Neplatná poptávka.');
      await store.put(`dismissed/${encodeURIComponent(body.dismiss)}`, { at: new Date().toISOString() });
      await audit('submission.dismiss', null);
      return { status: 200, body: { ok: true } };
    }
    const input = body.lead;
    if (!input || typeof input !== 'object' || Array.isArray(input)) return fail(400, 'Neplatná data.');
    const { out, error } = readFields({ source: 'manual', status: 'new', receivedAt: null, ...input }, { ...EDITABLE, ...ON_CREATE });
    if (error) return error;
    const given = Object.fromEntries(Object.entries(out).filter(([, v]) => v !== null));
    const denied = checkRole(session, given, null);
    if (denied) return denied;

    const blank = Object.fromEntries([...Object.keys(EDITABLE), ...Object.keys(ON_CREATE)].map((k) => [k, null]));
    const now = new Date().toISOString();
    const lead = { id: crypto.randomUUID(), ...blank, ...out, timezone: 'Europe/Prague', version: 1, createdAt: now, updatedAt: now, events: [event(session, 'created')] };
    const invalid = checkWhole(lead);
    if (invalid) return invalid;

    if (lead.externalId) {
      // Claim the external id first. If a previous attempt claimed it but failed
      // before saving, the retry finishes that same record.
      const extKey = `ext/${lead.source}/${encodeURIComponent(lead.externalId)}`;
      if (!(await store.put(extKey, { id: lead.id }, { isNew: true }))) {
        const claim = (await store.get(extKey))?.data;
        if (!claim || claim.deleted) return fail(410, 'Tahle poptávka už byla smazaná.');
        const existing = await store.get(`lead/${claim.id}`);
        if (existing) return { status: 200, body: { lead: existing.data, created: false } };
        lead.id = claim.id;
      }
    }
    if (!(await store.put(`lead/${lead.id}`, lead, { isNew: true }))) {
      return { status: 200, body: { lead: (await store.get(`lead/${lead.id}`)).data, created: false } };
    }
    await audit('lead.create', lead.id);
    return { status: 201, body: { lead, created: true } };
  }

  if (!id) return fail(405, 'Method Not Allowed');

  if (method === 'POST') {
    const note = text(20000)(body.note);
    if (!note || note === BAD) return fail(400, 'Poznámka je prázdná nebo moc dlouhá.');
    const e = event(session, 'note', { text: note });
    // Adding a note conflicts with nothing: on a parallel write, try again.
    for (let i = 0; i < 5; i++) {
      const found = await store.get(`lead/${id}`);
      if (!found) return fail(404, 'Poptávka neexistuje.');
      const next = { ...found.data, version: found.data.version + 1, updatedAt: e.at, events: [...found.data.events, e] };
      if (await store.put(`lead/${id}`, next, { etag: found.etag })) {
        await audit('note.create', id);
        return { status: 201, body: { lead: next } };
      }
    }
    return fail(503, 'Záznam právě upravuje někdo jiný. Zkus to znovu.');
  }

  if (method === 'PATCH') {
    const found = await store.get(`lead/${id}`);
    if (!found) return fail(404, 'Poptávka neexistuje.');
    const cur = found.data;
    if (!Number.isInteger(body.version)) return fail(400, 'Chybí verze záznamu.');
    const conflict = (lead) => fail(409, 'Záznam mezitím změnil někdo jiný.', { lead });
    if (body.version !== cur.version) return conflict(cur);
    if (!body.changes || typeof body.changes !== 'object' || Array.isArray(body.changes)) return fail(400, 'Neplatná data.');

    const { out, error } = readFields(body.changes, EDITABLE);
    if (error) return error;
    // Refuse a forbidden field even when its value is the same.
    const denied = checkRole(session, out, cur);
    if (denied) return denied;
    // A new status starts a new turn: an older "waiting on" would contradict it.
    if (own(out, 'status') && out.status !== cur.status && !own(out, 'waitingOn')) out.waitingOn = null;
    const changes = Object.fromEntries(Object.entries(out).filter(([k, v]) => v !== cur[k]));
    if (!Object.keys(changes).length) return { status: 200, body: { lead: cur } };

    const reason = text(1000)(body.reason);
    if (reason === BAD) return fail(400, 'Důvod je moc dlouhý.');
    if (!isAdmin && own(changes, 'status') && !reason) return fail(400, 'Ke změně stavu napiš důvod.', { field: 'reason' });
    if (changes.duplicateOf && (changes.duplicateOf === id || !(await store.get(`lead/${changes.duplicateOf}`)))) {
      return fail(400, 'Původní poptávka neexistuje.', { field: 'duplicateOf' });
    }
    const e = event(session, 'change', {
      fields: Object.fromEntries(Object.keys(changes).map((k) => [k, [cur[k], changes[k]]])),
      ...(reason ? { text: reason } : {}),
    });
    const next = { ...cur, ...changes, version: cur.version + 1, updatedAt: e.at, events: [...cur.events, e] };
    const invalid = checkWhole(next);
    if (invalid) return invalid;
    if (!(await store.put(`lead/${id}`, next, { etag: found.etag }))) {
      const latest = await store.get(`lead/${id}`);
      return latest ? conflict(latest.data) : fail(404, 'Poptávka neexistuje.');
    }
    await audit('lead.update', id, Object.keys(changes));
    return { status: 200, body: { lead: next } };
  }
  return fail(405, 'Method Not Allowed');
}
