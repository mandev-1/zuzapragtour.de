import React from 'react';
import { cleanPhoneForWa, fetchBookings, formatDateCz, STATUS_META, type Booking } from '../../lib/bookings';
import {
  CHANNEL_META, SOURCES, STAGE_META,
  blankContact, contactFromEnquiry, deleteContact, dismissEnquiry, exportContactsCsv, fetchContacts, fetchEnquiries,
  findMatch, isDue, lastAt, mergeInto, newId, parseMessage, phoneKey, saveContact,
  type Channel, type Contact, type Enquiry, type Source, type Stage,
} from '../../lib/contacts';

export interface ClientsHandle {
  openNew: () => void;
  exportCsv: () => void;
}

const STAGES = Object.keys(STAGE_META) as Stage[];
type Filter = 'all' | 'due' | Stage;

const CSS = `
.zcl{display:flex;flex-direction:column;gap:16px;font-family:var(--font-sans);color:#17191F}
.zcl *{box-sizing:border-box}
.zcl .material-symbols-outlined{font-size:17px}
.zcl button:focus-visible,.zcl a:focus-visible,.zcl select:focus-visible{outline:2px solid #14427B;outline-offset:2px}
.zcl-card{background:#fff;border:1px solid #E6E8EE;border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);overflow:hidden;min-width:0}
.zcl-h{display:flex;align-items:center;gap:8px;padding:13px 16px;border-bottom:1px solid #ECEEF2}
.zcl-h h2{margin:0;font-size:14px;font-weight:760}
.zcl-h .n{font-size:12px;font-weight:700;color:#8A5F22;background:#FCF5EA;border-radius:999px;padding:2px 8px}
.zcl-h .hint{margin-left:auto;font-size:12px;color:#6F747E}
.zcl-btn{border:1px solid #DDE2EA;background:#fff;border-radius:10px;padding:8px 12px;font:700 12.5px/1.2 var(--font-sans);color:#454954;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap}
.zcl-btn:hover{border-color:#14427B;color:#14427B}
.zcl-btn.primary{border-color:#14427B;background:#14427B;color:#fff}
.zcl-btn.primary:hover{background:#0E315C}
.zcl-btn.quiet{border-color:transparent;background:transparent;color:#626771}
.zcl-btn.quiet:hover{background:#F1F2F6}
.zcl-btn.danger:hover{background:#FDF2F3;color:#B42336}
.zcl-btn:disabled{opacity:.5;cursor:default}

.zcl-enq{display:grid;grid-template-columns:minmax(170px,240px) minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 16px;border-bottom:1px solid #F0F2F5}
.zcl-enq:last-child{border-bottom:0}
.zcl-enq p{margin:0;font-size:13px;line-height:1.5;color:#2E323B;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.zcl-enq .acts{display:flex;gap:4px}
.zcl-name{font-size:13.5px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.zcl-sub{font-size:12px;color:#6F747E;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zcl-hint{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#626771;line-height:1.5}

.zcl-main{display:grid;grid-template-columns:minmax(290px,380px) minmax(0,1fr);gap:16px;align-items:start}
.zcl-tools{display:flex;flex-direction:column;gap:10px;padding:12px;border-bottom:1px solid #ECEEF2}
.zcl-search{position:relative}
.zcl-search .material-symbols-outlined{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#8B909C;pointer-events:none}
.zcl input,.zcl select,.zcl textarea{border:1px solid #DDE2EA;border-radius:9px;padding:8px 10px;font:500 13px/1.45 var(--font-sans);color:#17191F;background:#fff;outline:none;width:100%;min-width:0}
.zcl input:focus,.zcl select:focus,.zcl textarea:focus{border-color:#14427B;box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zcl textarea{resize:vertical;min-height:70px}
.zcl .zcl-search input{padding-left:36px}
.zcl ::placeholder{color:#7B808B}
.zcl-chips{display:flex;flex-wrap:wrap;gap:6px}
.zcl-chip{border:1px solid #E2E5EC;background:#fff;border-radius:999px;padding:5px 10px;font:650 12px/1.2 var(--font-sans);color:#4E5461;cursor:pointer}
.zcl-chip:hover{border-color:#14427B;color:#14427B}
.zcl-chip.is-on{background:#17191F;border-color:#17191F;color:#fff}
.zcl-chip b{font-variant-numeric:tabular-nums;font-weight:600;opacity:.75;margin-left:3px}
.zcl-list{max-height:640px;overflow-y:auto}
.zcl-row{width:100%;border:0;border-bottom:1px solid #F0F2F5;background:#fff;text-align:left;padding:11px 14px;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;font-family:inherit;color:inherit}
.zcl-row:last-child{border-bottom:0}
.zcl-row:hover{background:#FAFBFD}
.zcl-row.is-on{background:#EEF3F9}
.zcl-row:focus-visible{outline-offset:-2px!important}
.zcl-tag{font-size:11px;font-weight:700;border-radius:6px;padding:2px 7px;align-self:start;justify-self:end;white-space:nowrap}
.zcl-due{font-size:12px;font-weight:700;color:#B42336}
.zcl-empty{padding:34px 22px;text-align:center;color:#626771;font-size:13px;line-height:1.6}
.zcl-empty h3{margin:0 0 4px;font-size:15px;color:#17191F}
.zcl-empty .zcl-btn{margin-top:14px}

.zcl-dh{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:16px 20px;border-bottom:1px solid #ECEEF2}
.zcl-dh h2{margin:0;font-size:19px;font-weight:780;letter-spacing:-.02em;overflow-wrap:anywhere}
.zcl-dh .links{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.zcl-back{display:none}
.zcl-db{padding:18px 20px;display:flex;flex-direction:column;gap:20px}
.zcl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.zcl-modal .zcl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.zcl-f{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:#626771;min-width:0}
.zcl-f.full{grid-column:1/-1}
.zcl-sec h3{margin:0 0 10px;font-size:13.5px;font-weight:760}
.zcl-add{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.zcl-add .r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}
.zcl-msg{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;padding:11px 0;border-top:1px solid #F0F2F5}
.zcl-msg>.material-symbols-outlined{color:#14427B;margin-top:1px}
.zcl-msg p{margin:3px 0 0;font-size:13px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;max-width:75ch}
.zcl-bk{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 0;border-top:1px solid #F0F2F5;font-size:13px}
.zcl-df{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 20px;border-top:1px solid #ECEEF2;font-size:12px;color:#6F747E}

.zcl-bg{position:fixed;inset:0;z-index:135;background:rgba(16,18,26,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.zcl-modal{width:min(620px,100%);max-height:92vh;overflow-y:auto;background:#fff;border-radius:18px;box-shadow:0 28px 72px rgba(16,18,26,.28)}
.zcl-modal .zcl-h{padding:16px 20px}
.zcl-modal .zcl-h h2{font-size:17px}
.zcl-modal .zcl-h .zcl-btn{margin-left:auto;padding:6px}
.zcl-mb{padding:16px 20px;display:flex;flex-direction:column;gap:16px}
.zcl-mb textarea.paste{min-height:120px}
.zcl-match{background:#E8EEF6;color:#14427B;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5}
.zcl-mf{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px 16px;border-top:1px solid #ECEEF2}

@media(max-width:1080px){
  .zcl-main{grid-template-columns:1fr}
  .zcl-main.has-open .zcl-left{display:none}
  .zcl-main:not(.has-open) .zcl-right{display:none}
  .zcl-back{display:inline-flex}
  .zcl-list{max-height:none}
}
@media(max-width:740px){
  .zcl-enq{grid-template-columns:1fr;gap:8px}
  .zcl-h{flex-wrap:wrap}
  .zcl-dh .links{margin-left:0;width:100%}
  .zcl input,.zcl select,.zcl textarea{font-size:16px}
  .zcl-btn,.zcl-chip{min-height:40px}
}
`;

const Icon = ({ name }: { name: string }) => <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;
const day = (iso: string) => new Date(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
const errText = (e: unknown) => (e instanceof Error ? e.message : 'Chyba sítě.');

export const ClientsPanel = React.forwardRef<ClientsHandle, { onNotify: (msg: string, err?: boolean) => void }>(function ClientsPanel({ onNotify }, ref) {
  const [contacts, setContacts] = React.useState<Contact[]>([]);
  const [state, setState] = React.useState<'loading' | 'ready' | 'error'>('loading');
  const [local, setLocal] = React.useState(false);
  const [dismissed, setDismissed] = React.useState<string[]>([]);
  const [forms, setForms] = React.useState<{ configured: boolean; sample?: boolean; error?: string; enquiries: Enquiry[] } | null>(null);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [openId, setOpenId] = React.useState('');
  const [filter, setFilter] = React.useState<Filter>('all');
  const [query, setQuery] = React.useState('');
  const [adding, setAdding] = React.useState(false);

  // Always the latest list, and one write at a time: a field saved on blur can't
  // overwrite or resurrect what the next click changed.
  const latest = React.useRef<Contact[]>([]);
  const queue = React.useRef<Promise<unknown>>(Promise.resolve());
  const commit = (next: Contact[]) => { latest.current = next; setContacts(next); };
  const enqueue = <T,>(job: () => Promise<T>): Promise<T> => {
    const p = queue.current.then(job);
    queue.current = p.catch(() => undefined);
    return p;
  };

  const load = React.useCallback(() => {
    setState('loading');
    fetchContacts().then((d) => {
      commit(d.contacts); setDismissed(d.dismissed); setLocal(!!d.local); setState('ready');
    }).catch(() => setState('error'));
    fetchEnquiries().then(setForms).catch((e) => setForms({ configured: true, error: errText(e), enquiries: [] }));
    fetchBookings().then((d) => setBookings(d.items));
  }, []);
  React.useEffect(load, [load]);

  /** Shows the change at once; on failure puts the previous version back. */
  const put = async (c: Contact, done?: string): Promise<boolean> => {
    const before = latest.current.find((x) => x.id === c.id);
    commit(before ? latest.current.map((x) => (x.id === c.id ? c : x)) : [c, ...latest.current]);
    try {
      await enqueue(() => saveContact(c));
      if (done) onNotify(done);
      return true;
    } catch (e) {
      // Leave it alone when something newer has replaced this version meanwhile.
      if (latest.current.some((x) => x === c)) {
        commit(before ? latest.current.map((x) => (x === c ? before : x)) : latest.current.filter((x) => x !== c));
      }
      onNotify(`Neuloženo: ${errText(e)}`, true);
      return false;
    }
  };

  /** New contact, or its messages added to the one with the same e-mail or phone. */
  const add = async (c: Contact): Promise<boolean> => {
    const match = findMatch(latest.current, c);
    const target = match ? mergeInto(match, c) : c;
    const ok = await put(target, match ? `Přidáno ke kontaktu ${match.name}.` : `${c.name} je v kontaktech.`);
    if (ok) { setFilter('all'); setQuery(''); setOpenId(target.id); }
    return ok;
  };

  const hide = async (id: string) => {
    setDismissed((l) => [...l, id]);
    try { await enqueue(() => dismissEnquiry(id)); } catch (e) {
      setDismissed((l) => l.filter((x) => x !== id));
      onNotify(`Neuloženo: ${errText(e)}`, true);
    }
  };

  const remove = async (id: string) => {
    const c = latest.current.find((x) => x.id === id);
    if (!c || !window.confirm(`Smazat kontakt ${c.name} i s celou historií? Nejde to vrátit.`)) return;
    try {
      // Otherwise the contact's enquiries would come back as new ones.
      const refs = c.messages.flatMap((m) => (m.ref ? [m.ref] : []));
      for (const r of refs) await enqueue(() => dismissEnquiry(r));
      await enqueue(() => deleteContact(id));
      setDismissed((l) => [...l, ...refs]);
      commit(latest.current.filter((x) => x.id !== id));
      setOpenId('');
      onNotify('Kontakt smazán.');
    } catch (e) { onNotify(`Nesmazáno: ${errText(e)}`, true); }
  };

  React.useImperativeHandle(ref, () => ({
    openNew: () => { if (state === 'ready') setAdding(true); else onNotify('Kontakty nejsou načtené.', true); },
    exportCsv: () => { exportContactsCsv(latest.current); onNotify('CSV s kontakty je připravené.'); },
  }), [onNotify, state]);

  const inbox = React.useMemo(() => {
    const done = new Set([...dismissed, ...contacts.flatMap((c) => c.messages.map((m) => m.ref))]);
    return (forms?.enquiries || []).filter((e) => !done.has(e.id));
  }, [forms, dismissed, contacts]);

  const matches = (c: Contact, f: Filter) => (f === 'all' ? c.stage !== 'archiv' : f === 'due' ? isDue(c) : c.stage === f);
  const q = query.trim().toLowerCase();
  const shown = contacts
    .filter((c) => (q
      ? [c.name, c.email, c.phone, c.tour, c.note, ...c.messages.map((m) => m.text)].join(' ').toLowerCase().includes(q) && (filter === 'all' || matches(c, filter))
      : matches(c, filter)))
    .sort((a, b) => Number(isDue(b)) - Number(isDue(a)) || lastAt(b).localeCompare(lastAt(a)));
  const open = contacts.find((c) => c.id === openId);

  return (
    <div className="zcl">
      <style>{CSS}</style>

      {state === 'ready' && inbox.length > 0 && (
        <section className="zcl-card">
          <div className="zcl-h">
            <h2>Nové poptávky z webu</h2><span className="n">{inbox.length}</span>
            {forms?.sample && <span className="hint">Ukázkové poptávky, ostré se načtou až na Netlify</span>}
          </div>
          {inbox.map((e) => {
            const known = findMatch(contacts, e);
            return (
              <div className="zcl-enq" key={e.id}>
                <div style={{ minWidth: 0 }}>
                  <div className="zcl-name">{e.name || e.email}</div>
                  <div className="zcl-sub">{day(e.at)}{e.tour ? ` · ${e.tour}` : ''}</div>
                </div>
                <p title={e.message}>{e.message || 'Bez zprávy'}</p>
                <div className="acts">
                  <button type="button" className="zcl-btn quiet" onClick={() => hide(e.id)}>Skrýt</button>
                  <button type="button" className="zcl-btn" onClick={() => add(contactFromEnquiry(e))}>
                    <Icon name={known ? 'add_comment' : 'person_add'} />{known ? `Přidat k: ${known.name}` : 'Do kontaktů'}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
      {forms && (!forms.configured || forms.error) && (
        <div className="zcl-hint"><Icon name="info" />
          {forms.error ? `Poptávky z webu se nenačetly. ${forms.error}` : 'Poptávky z webu se sem začnou načítat, až bude na Netlify nastavený FORMS_API_TOKEN.'}
        </div>
      )}

      {state === 'error' ? (
        <div className="zcl-card zcl-empty">
          <h3>Kontakty se nenačetly</h3>
          Server s kontakty neodpovídá.<br />
          <button type="button" className="zcl-btn" onClick={load}><Icon name="refresh" />Zkusit znovu</button>
        </div>
      ) : state === 'loading' ? (
        <div className="zcl-card zcl-empty">Načítám kontakty…</div>
      ) : contacts.length === 0 ? (
        <div className="zcl-card zcl-empty">
          <h3>Zatím tu nikdo není</h3>
          Vlož zprávu z e-mailu nebo WhatsAppu a jméno, e-mail a telefon se vyplní samy.<br />
          <button type="button" className="zcl-btn primary" onClick={() => setAdding(true)}><Icon name="person_add" />Přidat první kontakt</button>
        </div>
      ) : (
        <div className={`zcl-main ${open ? 'has-open' : ''}`}>
          <section className="zcl-card zcl-left" aria-label="Seznam kontaktů">
            <div className="zcl-tools">
              <div className="zcl-search"><Icon name="search" /><input type="search" aria-label="Hledat v kontaktech" placeholder="Jméno, telefon, text zprávy" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
              <div className="zcl-chips">
                {([['all', 'Vše'], ['due', 'Ozvat se'], ...STAGES.map((s) => [s, STAGE_META[s].label])] as [Filter, string][]).map(([k, label]) => (
                  <button type="button" key={k} aria-pressed={filter === k} className={`zcl-chip ${filter === k ? 'is-on' : ''}`} onClick={() => setFilter(k)}>
                    {label}<b>{contacts.filter((c) => matches(c, k)).length}</b>
                  </button>
                ))}
              </div>
            </div>
            <div className="zcl-list">
              {shown.length === 0 && <div className="zcl-empty">Nikdo neodpovídá hledání.</div>}
              {shown.map((c) => (
                <button type="button" key={c.id} className={`zcl-row ${c.id === openId ? 'is-on' : ''}`} aria-current={c.id === openId || undefined} onClick={() => setOpenId(c.id)}>
                  <span className="zcl-name">{c.name}</span>
                  <span className="zcl-tag" style={{ background: STAGE_META[c.stage].bg, color: STAGE_META[c.stage].fg }}>{STAGE_META[c.stage].label}</span>
                  <span className="zcl-sub">{c.email || c.phone || 'Bez kontaktu'}</span>
                  {isDue(c) ? <span className="zcl-due">Ozvat se</span> : <span className="zcl-sub">{day(lastAt(c))}</span>}
                </button>
              ))}
            </div>
          </section>
          <section className="zcl-card zcl-right" aria-label="Detail kontaktu">
            {open
              ? <Detail key={open.id} c={open} bookings={bookings} onBack={() => setOpenId('')} onRemove={() => remove(open.id)}
                  onPatch={(p, done) => { const cur = latest.current.find((x) => x.id === open.id); return cur ? put({ ...cur, ...(typeof p === 'function' ? p(cur) : p) }, done) : Promise.resolve(false); }} />
              : <div className="zcl-empty">Vyber kontakt ze seznamu.</div>}
          </section>
        </div>
      )}

      {local && <div className="zcl-hint"><Icon name="info" />Lokální verze: kontakty se ukládají jen na tomto počítači, do ostrého adminu se nepřenesou.</div>}
      {adding && <AddDialog contacts={contacts} onClose={() => setAdding(false)} onAdd={add} />}
    </div>
  );
});

type Patch = Partial<Contact> | ((c: Contact) => Partial<Contact>);

function Detail({ c, bookings, onPatch, onBack, onRemove }: {
  c: Contact; bookings: Booking[]; onBack: () => void; onRemove: () => void;
  onPatch: (p: Patch, done?: string) => Promise<boolean>;
}) {
  const [text, setText] = React.useState('');
  const [channel, setChannel] = React.useState<Channel>('email');
  const wa = cleanPhoneForWa(c.phone).replace(/^00/, '');
  const visits = bookings.filter((b) => (c.email && b.email.toLowerCase() === c.email.toLowerCase()) || (phoneKey(c.phone) && phoneKey(b.phone) === phoneKey(c.phone)));

  const field = (key: 'name' | 'email' | 'phone' | 'tour' | 'note') => ({
    defaultValue: c[key],
    key: `${key}:${c[key]}`, // a reverted save shows the stored value again
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const v = e.target.value.trim();
      if (key === 'name' && !v) { e.target.value = c.name; return; }
      if (v !== c[key]) onPatch({ [key]: v }, 'Uloženo.');
    },
  });
  const { key: kName, ...fName } = field('name');
  const { key: kEmail, ...fEmail } = field('email');
  const { key: kPhone, ...fPhone } = field('phone');
  const { key: kTour, ...fTour } = field('tour');
  const { key: kNote, ...fNote } = field('note');

  const addMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText('');
    const ok = await onPatch((cur) => ({ messages: [...cur.messages, { id: newId('m'), at: new Date().toISOString(), channel, text: t }] }), 'Zapsáno do historie.');
    if (!ok) setText(t);
  };

  return (
    <>
      <div className="zcl-dh">
        <button type="button" className="zcl-btn quiet zcl-back" onClick={onBack}><Icon name="arrow_back" />Kontakty</button>
        <h2>{c.name}</h2>
        <div className="links">
          {c.email && <a className="zcl-btn" href={`mailto:${encodeURIComponent(c.email)}`}><Icon name="mail" />Napsat</a>}
          {/^\s*(\+|00)/.test(c.phone) && <a className="zcl-btn" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" />WhatsApp</a>}
          {c.phone && <a className="zcl-btn" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}><Icon name="call" />Zavolat</a>}
        </div>
      </div>
      <div className="zcl-db">
        <div className="zcl-grid">
          <label className="zcl-f">Jméno<input key={kName} {...fName} /></label>
          <label className="zcl-f">E-mail<input type="email" key={kEmail} {...fEmail} /></label>
          <label className="zcl-f">Telefon<input type="tel" key={kPhone} {...fPhone} /></label>
          <label className="zcl-f">Stav
            <select value={c.stage} onChange={(e) => onPatch({ stage: e.target.value as Stage }, 'Uloženo.')}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_META[s].label}</option>)}
            </select>
          </label>
          <label className="zcl-f">Ozvat se
            <input type="date" key={c.followUp} defaultValue={c.followUp} onBlur={(e) => { if (e.target.value !== c.followUp) onPatch({ followUp: e.target.value }, 'Uloženo.'); }} />
          </label>
          <label className="zcl-f">Jazyk
            <select value={c.lang} onChange={(e) => onPatch({ lang: e.target.value as 'de' | 'en' }, 'Uloženo.')}><option value="de">Němčina</option><option value="en">Angličtina</option></select>
          </label>
          <label className="zcl-f full">Zájem o prohlídku<input key={kTour} {...fTour} /></label>
          <label className="zcl-f full">Poznámka<textarea key={kNote} {...fNote} placeholder="Co si o hostovi pamatovat" /></label>
        </div>

        {visits.length > 0 && (
          <div className="zcl-sec">
            <h3>Rezervace</h3>
            {visits.map((b) => (
              <div className="zcl-bk" key={b.id}>
                <strong>{formatDateCz(b.date)}</strong><span>{b.tourTitle}</span>
                <span className="zcl-tag" style={{ background: STATUS_META[b.status].bg, color: STATUS_META[b.status].fg, alignSelf: 'center' }}>{STATUS_META[b.status].label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="zcl-sec">
          <h3>Historie</h3>
          <form className="zcl-add" onSubmit={addMessage}>
            <textarea aria-label="Nový záznam do historie" placeholder="Vlož další zprávu nebo napiš, na čem jste se domluvili" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="r">
              <div className="zcl-chips">
                {(['email', 'whatsapp', 'telefon', 'poznamka'] as Channel[]).map((k) => (
                  <button type="button" key={k} aria-pressed={channel === k} className={`zcl-chip ${channel === k ? 'is-on' : ''}`} onClick={() => setChannel(k)}>{CHANNEL_META[k].label}</button>
                ))}
              </div>
              <button type="submit" className="zcl-btn" disabled={!text.trim()}>Zapsat</button>
            </div>
          </form>
          {[...c.messages].sort((a, b) => b.at.localeCompare(a.at)).map((m) => (
            <div className="zcl-msg" key={m.id}>
              <Icon name={CHANNEL_META[m.channel].icon} />
              <div><div className="zcl-sub">{CHANNEL_META[m.channel].label} · {day(m.at)}</div><p>{m.text}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="zcl-df">
        <span>Přidáno {day(c.createdAt)} · {CHANNEL_META[c.source].label}</span>
        <button type="button" className="zcl-btn quiet danger" onClick={onRemove}><Icon name="delete" />Smazat</button>
      </div>
    </>
  );
}

function AddDialog({ contacts, onClose, onAdd }: { contacts: Contact[]; onClose: () => void; onAdd: (c: Contact) => Promise<boolean> }) {
  const [c, setC] = React.useState<Contact>(blankContact);
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const touched = React.useRef(new Set<string>()); // typed by hand: a later paste must not replace it
  const match = findMatch(contacts, c);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (key: 'name' | 'email' | 'phone' | 'lang' | 'source', value: string) => {
    touched.current.add(key);
    setC((x) => ({ ...x, [key]: value }));
  };
  const onText = (v: string) => {
    setText(v);
    const p = parseMessage(v);
    const found = { name: p.name, email: p.email, phone: p.phone, lang: p.lang, source: p.channel };
    setC((x) => ({ ...x, ...Object.fromEntries(Object.entries(found).filter(([k]) => !touched.current.has(k))) }));
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = c.name.trim() || match?.name || '';
    if (!name || busy) return;
    setBusy(true);
    const t = text.trim();
    const ok = await onAdd({ ...c, name, email: c.email.trim(), phone: c.phone.trim(), messages: t ? [{ id: newId('m'), at: new Date().toISOString(), channel: c.source, text: t }] : [] });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <div className="zcl-bg" onMouseDown={(e) => { if (e.target === e.currentTarget && !text && !c.name) onClose(); }}>
      <form className="zcl-modal" role="dialog" aria-modal="true" aria-labelledby="zcl-add-title" onSubmit={submit}>
        <div className="zcl-h">
          <h2 id="zcl-add-title">Přidat kontakt</h2>
          <button type="button" className="zcl-btn quiet" onClick={onClose} aria-label="Zavřít"><Icon name="close" /></button>
        </div>
        <div className="zcl-mb">
          <label className="zcl-f">Zpráva z e-mailu nebo WhatsAppu
            <textarea className="paste" autoFocus value={text} onChange={(e) => onText(e.target.value)} placeholder="Vlož celou zprávu i s podpisem. Údaje níž se vyplní samy." />
          </label>
          <div className="zcl-grid">
            <label className="zcl-f full">Jméno<input required={!match} value={c.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label className="zcl-f">E-mail<input type="email" value={c.email} onChange={(e) => set('email', e.target.value)} /></label>
            <label className="zcl-f">Telefon<input type="tel" value={c.phone} onChange={(e) => set('phone', e.target.value)} /></label>
            <label className="zcl-f">Odkud
              <select value={c.source} onChange={(e) => set('source', e.target.value as Source)}>{SOURCES.map((s) => <option key={s} value={s}>{CHANNEL_META[s].label}</option>)}</select>
            </label>
            <label className="zcl-f">Jazyk
              <select value={c.lang} onChange={(e) => set('lang', e.target.value)}><option value="de">Němčina</option><option value="en">Angličtina</option></select>
            </label>
          </div>
          {match && <div className="zcl-match" role="status">{match.name} už v kontaktech je. Zpráva se přidá do historie.</div>}
        </div>
        <div className="zcl-mf">
          <button type="button" className="zcl-btn quiet" onClick={onClose}>Zrušit</button>
          <button type="submit" className="zcl-btn primary" disabled={busy}>{busy ? 'Ukládá se…' : match ? 'Přidat do historie' : 'Přidat kontakt'}</button>
        </div>
      </form>
    </div>
  );
}

export default ClientsPanel;
