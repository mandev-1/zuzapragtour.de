import React from 'react';
import { fetchAccount, saveAccount, type Account } from '../../lib/leads';

const MIN = 24; // same as MIN_PASSWORD in netlify/lib/accounts.mjs

const CSS = `
.zac{max-width:640px;background:#fff;border:1px solid #E6E8EE;border-radius:14px;box-shadow:0 1px 2px rgba(21,25,38,.03);padding:22px 24px;font-family:var(--font-sans);color:#17191F}
.zac *{box-sizing:border-box}
.zac h2{margin:0;font-size:17px;font-weight:780;letter-spacing:-.02em}
.zac p{margin:6px 0 0;font-size:13px;line-height:1.6;color:#5B606A;max-width:62ch}
.zac-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.zac-state{font-size:12px;font-weight:700;border-radius:6px;padding:3px 8px;background:#F3F4F6;color:#5B606A}
.zac-state.on{background:#E5F5EF;color:#0F6B53}
.zac form{margin-top:18px;padding-top:18px;border-top:1px solid #ECEEF2;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.zac label{font-size:12px;font-weight:650;color:#5B606A}
.zac input{width:100%;border:1px solid #DDE2EA;border-radius:9px;padding:9px 11px;font:500 14px/1.4 var(--font-sans);color:#17191F;outline:none}
.zac input:focus{border-color:#14427B;box-shadow:0 0 0 3px rgba(20,66,123,.1)}
.zac form .zcc-btn{margin-top:8px}
.zac .zcc-btn:disabled{opacity:.5;cursor:default}
.zac .err{color:#B42336}
@media(max-width:740px){.zac{padding:18px}.zac input{font-size:16px}}
`;

/** AccountPanel — Nastavení: create, switch off and re-key Karla's account. */
export function AccountPanel({ onNotify }: { onNotify: (msg: string, err?: boolean) => void }) {
  const [account, setAccount] = React.useState<Account | null | undefined>(undefined);
  const [error, setError] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => { fetchAccount().then((d) => setAccount(d.account)).catch((e) => setError(e.message)); }, []);

  const save = async (change: Parameters<typeof saveAccount>[0], done: string) => {
    setBusy(true);
    try {
      setAccount((await saveAccount(change)).account);
      setPassword('');
      onNotify(done);
    } catch (e) { onNotify((e as Error).message, true); }
    setBusy(false);
  };

  return (
    <section className="zac">
      <style>{CSS}</style>
      <div className="zac-row">
        <h2>Přístup pro Karlu</h2>
        {account && <span className={`zac-state ${account.active ? 'on' : ''}`}>{account.active ? 'Zapnutý' : 'Vypnutý'}</span>}
      </div>
      <p>Karla se přihlašuje jménem <strong>karla-agent</strong> a vidí jen Klienty. Může poptávky zakládat a doplňovat. Nemůže je mazat, exportovat, potvrzovat termíny ani měnit cenu.</p>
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
        </>
      )}
    </section>
  );
}

export default AccountPanel;
