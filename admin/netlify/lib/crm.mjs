// CRM logic behind /.netlify/functions/crm, independent of where data lives.
// Production passes a Netlify Blobs store, `npm run dev` a local JSON file
// (vite.config.ts), so both run the same code. Guest data never goes to git.
//
// Keys: contact/<id> → Contact, dismissed/<submission id> → { at }
// store = { keys(prefix), get(key), set(key, value), del(key) }

const ID = /^[\w-]{1,80}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STAGES = ['novy', 'jednani', 'host', 'archiv'];
const CHANNELS = ['formular', 'email', 'whatsapp', 'telefon', 'poznamka'];

const str = (v, max) => (typeof v === 'string' ? v : '').trim().slice(0, max);
const iso = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : new Date().toISOString());

/** Keeps only known fields with sane sizes; null when the contact is unusable. */
export function cleanContact(c) {
  if (!c || !ID.test(c.id || '')) return null;
  const name = str(c.name, 200);
  if (!name) return null;
  return {
    id: c.id,
    name,
    email: str(c.email, 200).toLowerCase(),
    phone: str(c.phone, 60),
    lang: c.lang === 'en' ? 'en' : 'de',
    source: CHANNELS.includes(c.source) && c.source !== 'poznamka' ? c.source : 'email',
    stage: STAGES.includes(c.stage) ? c.stage : 'novy',
    tour: str(c.tour, 200),
    note: str(c.note, 5000),
    followUp: DAY.test(c.followUp || '') ? c.followUp : '',
    messages: (Array.isArray(c.messages) ? c.messages : []).slice(0, 500).filter((m) => m && ID.test(m.id || '')).map((m) => ({
      id: m.id,
      at: iso(m.at),
      channel: CHANNELS.includes(m.channel) ? m.channel : 'poznamka',
      text: str(m.text, 20000),
      ...(ID.test(m.ref || '') ? { ref: m.ref } : {}),
    })),
    createdAt: iso(c.createdAt),
    updatedAt: new Date().toISOString(),
  };
}

export async function handleCrm({ method, query, body }, store) {
  if (method === 'GET') {
    const [keys, dismissed] = await Promise.all([store.keys('contact/'), store.keys('dismissed/')]);
    const contacts = (await Promise.all(keys.map((k) => store.get(k)))).filter(Boolean);
    return { status: 200, body: { contacts, dismissed: dismissed.map((k) => k.slice('dismissed/'.length)) } };
  }
  if (method === 'POST') {
    if (body?.dismiss !== undefined) {
      if (!ID.test(body.dismiss || '')) return { status: 400, body: { error: 'Neplatná poptávka.' } };
      await store.set(`dismissed/${body.dismiss}`, { at: new Date().toISOString() });
      return { status: 200, body: { ok: true } };
    }
    const contact = cleanContact(body?.contact);
    if (!contact) return { status: 400, body: { error: 'Kontakt musí mít jméno.' } };
    await store.set(`contact/${contact.id}`, contact);
    return { status: 200, body: { contact } };
  }
  if (method === 'DELETE') {
    if (!ID.test(query.id || '')) return { status: 400, body: { error: 'Neplatný kontakt.' } };
    await store.del(`contact/${query.id}`);
    return { status: 200, body: { ok: true } };
  }
  return { status: 405, body: { error: 'Method Not Allowed' } };
}
