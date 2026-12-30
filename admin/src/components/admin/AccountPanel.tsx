import React from 'react';
import { fetchAccount, fetchEnquiries, saveAccount, type Account } from '../../lib/leads';

const MIN = 24; // same as MIN_PASSWORD in netlify/lib/accounts.mjs

const CSS = `
.zac{max-width:640px;background:var(--surface);border:1px solid var(--border-card);border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);padding:22px 24px;font-family:var(--font-sans);color:var(--ink)}
.zac *{box-sizing:border-box}
.zac h2{margin:0;font-size:17px;font-weight:780;letter-spacing:-.02em}
.zac p{margin:6px 0 0;font-size:13px;line-height:1.6;color:var(--secondary);max-width:62ch}
.zac-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.zac-state{font-size:12px;font-weight:700;border-radius:6px;padding:3px 8px;background:var(--neutral);color:var(--secondary)}
.zac-state.on{background:var(--success-soft);color:var(--success-text)}
.zac form{margin-top:18px;padding-top:18px;border-top:1px solid var(--divider);display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.zac label{font-size:12px;font-weight:650;color:var(--secondary)}
.zac input{width:100%;border:1px solid var(--border-control);border-radius:9px;padding:9px 11px;font:500 14px/1.4 var(--font-sans);color:var(--ink);outline:none}
.zac input:focus{border-color:var(--link);box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zac form .zcc-btn{margin-top:8px}
.zac .zcc-btn:disabled{opacity:.5;cursor:default}
.zac .err{color:var(--danger)}
.zac+.zac{margin-top:16px}
.zac h3{margin:0;font-size:15px;font-weight:720}
.zac-api{margin-top:18px;padding-top:18px;border-top:1px solid var(--divider)}
.zac-api .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.zac-token{margin-top:12px;padding:12px;border-radius:10px;background:var(--pending);color:light-dark(#6E4710,var(--warn));font-size:13px;line-height:1.55}
.zac-token code{display:block;margin:8px 0;font-size:13px;color:var(--ink);overflow-wrap:anywhere;user-select:all}
@media(max-width:740px){.zac{padding:18px}.zac input{font-size:16px}}
`;

/** AccountPanel — Nastavení: create, switch off and re-key Karla's account. */
export function AccountPanel({ onNotify }: { onNotify: (msg: string, err?: boolean) => void }) {
  const [account, setAccount] = React.useState<Account | null | undefined>(undefined);
  const [error, setError] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [token, setToken] = React.useState(''); // shown once, right after it is made
  const [forms, setForms] = React.useState('Zjišťuji…');

  React.useEffect(() => { fetchAccount().then((d) => setAccount(d.account)).catch((e) => setError(e.message)); }, []);
  React.useEffect(() => {
    fetchEnquiries()
      .then((d) => setForms(!d.configured ? 'Nenačítají se. Na Netlify chybí proměnná FORMS_API_TOKEN.' : d.sample ? 'Lokální verze ukazuje jen vymyšlené poptávky.' : 'Načítají se v pořádku.'))
      .catch((e) => setForms(`Nenačetly se. ${e.message}`));
  }, []);

  const save = async (change: Parameters<typeof saveAccount>[0], done: string) => {
    setBusy(true);
    try {
      const r = await saveAccount(change);
      setAccount(r.account);
      setToken(r.token || '');
      setPassword('');
      onNotify(done);
    } catch (e) { onNotify((e as Error).message, true); }
    setBusy(false);
  };

  const date = (iso: string) => new Date(iso).toLocaleDateString('cs-CZ');

  return (
    <>
    <section className="zac">
      <style>{CSS}</style>
      <div className="zac-row">
        <h2>Přístup pro Karlu</h2>
        {account && <span className={`zac-state ${account.active ? 'on' : ''}`}>{account.active ? 'Zapnutý' : 'Vypnutý'}</span>}
      </div>
      <p>Karla se přihlašuje jménem <strong>karla-agent</strong> a vidí jen Klienty. Může poptávky zakládat a doplňovat. Nemůže je mazat, exportovat, potvrzovat termíny ani měnit cenu. Vypnutí účtu ji hned odhlásí a zruší i token.</p>
      {error ? <p className="err" role="alert">Účet se nenačetl. {error}</p> : account === undefined ? <p>Načítám účet…</p> : (
        <>
          {account && (
            <p>
              <button type="button" className="zcc-btn ghost" disabled={busy} onClick={() => save({ active: !account.active }, account.active ? 'Účet je vypnutý a Karla odhlášená.' : 'Účet je zapnutý.')}>
                <span className="material-symbols-outlined" aria-hidden="true">{account.active ? 'block' : 'check'}</span>{account.active ? 'Vypnout účet' : 'Zapnout účet'}
              </button>
            </p>
          )}
          <form onSubmit={(e) => { e.preventDefault(); save({ password }, account ? 'Heslo je změněné a Karla odhlášená.' : 'Účet karla-agent je založený.'); }}>
            <input type="text" name="username" autoComplete="username" value="karla-agent" readOnly hidden />
            <label htmlFor="zac-pass">{account ? 'Nové heslo' : 'Heslo'}</label>
            <input id="zac-pass" type="password" autoComplete="new-password" minLength={MIN} required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="zac-hint" />
            <p id="zac-hint">Vygeneruj ho ve správci hesel, aspoň {MIN} znaků. Tady už se znovu nezobrazí.</p>
            <button type="submit" className="zcc-btn primary" disabled={busy || password.length < MIN}>{account ? 'Změnit heslo' : 'Založit účet'}</button>
          </form>
          {account?.active && (
            <div className="zac-api">
              <h3>Přístup přes API</h3>
              <p>S tokenem Karla pracuje bez přihlašování v prohlížeči. Má stejná omezení a každá změna je v historii.{account.token && ` Token platí od ${date(account.token.createdAt)} do ${date(account.token.expiresAt)}.`}</p>
              {token && (
                <div className="zac-token" role="status">Token uvidíš jen teď. Ulož ho rovnou do Karlina bezpečného úložiště, neposílej ho do chatu.
                  <code>{token}</code>
                  <button type="button" className="zcc-btn ghost" onClick={() => navigator.clipboard.writeText(token).then(() => onNotify('Token je zkopírovaný.'), () => onNotify('Kopírování se nepovedlo.', true))}>Kopírovat token</button>
                  <p>Adresa: {window.location.origin}/api/v1</p>
                </div>
              )}
              <div className="acts">
                <button type="button" className="zcc-btn ghost" disabled={busy} onClick={() => { if (!account.token || window.confirm('Vytvořit nový token? Ten současný hned přestane platit.')) save({ token: 'create' }, 'Token je vytvořený.'); }}>{account.token ? 'Vytvořit nový token' : 'Vytvořit token'}</button>
                {account.token && <button type="button" className="zcc-btn ghost" disabled={busy} onClick={() => save({ token: 'revoke' }, 'Token už neplatí.')}>Zrušit token</button>}
              </div>
            </div>
          )}
        </>
      )}
    </section>
    <section className="zac"><h2>Poptávky z formuláře</h2><p role="status">{forms}</p></section>
    </>
  );
}

export default AccountPanel;
