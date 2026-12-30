import React from 'react';
import { login, type Session } from '../lib/api';

const CSS = `
.zlg{position:fixed;inset:0;display:grid;place-items:center;padding:1.5rem;font-family:var(--font-sans);color:var(--ink);overflow:auto}
.zlg__bg{position:fixed;inset:0;z-index:0}
.zlg__bg img{width:100%;height:100%;object-fit:cover}
.zlg__bg::after{content:"";position:absolute;inset:0;background:linear-gradient(135deg,rgba(11,46,89,.86),rgba(16,18,26,.92))}
.zlg__card{position:relative;z-index:1;width:100%;max-width:430px;background:var(--surface);border:1px solid var(--rule);border-radius:var(--radius-xl);box-shadow:var(--shadow-xl);padding:clamp(1.75rem,5vw,2.5rem)}
.zlg__brand{display:flex;align-items:center;gap:11px;margin:0 0 1.5rem}
.zlg__mark{width:37px;height:37px;border-radius:12px;background:linear-gradient(145deg,#F2676C 0%,#D7141A 55%,#A50E13 100%);display:grid;place-items:center;color:#fff;font-size:25px;font-weight:800;letter-spacing:-.12em;box-shadow:0 5px 22px #D7141A40}
.zlg__mark span{transform:translate(-2px,-1px)}
.zlg__bname{display:block;font-size:17px;font-weight:800;letter-spacing:-.7px;line-height:1.05;color:var(--ink)}
.zlg__bname i{font-style:normal;color:var(--red)}
.zlg__bsub{display:block;margin-top:5px;font-size:9px;letter-spacing:2px;color:var(--stone-400);font-weight:700}
.zlg__eyebrow{display:flex;align-items:center;gap:9px;font-size:10px;font-weight:800;letter-spacing:1.65px;text-transform:uppercase;color:var(--brass-deep)}
.zlg__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#D7141A}
.zlg__title{font-family:var(--font-title);font-size:clamp(2rem,5vw,2.55rem);line-height:1.06;color:var(--ink);margin:.7rem 0 .5rem;font-weight:var(--weight-title);letter-spacing:-.04em}
.zlg__title em{font-style:normal;color:var(--accent)}
.zlg__sub{font-family:var(--font-sans);font-size:.96rem;line-height:1.55;color:var(--ink-soft);margin:0 0 1.5rem;text-wrap:balance}
.zlg__field{margin-bottom:1rem}
.zlg__field label{display:block;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--ink-mute);margin-bottom:.4rem}
.zlg__inputwrap{position:relative;display:flex;align-items:center}
.zlg__inputwrap input{width:100%;box-sizing:border-box;border:1px solid var(--rule);border-radius:var(--radius-md);background:var(--surface);padding:.82rem 2.8rem .82rem 1rem;font-family:var(--font-sans);font-size:.98rem;color:var(--ink);outline:none;transition:border-color var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out)}
.zlg__inputwrap input:focus{border-color:var(--burgundy);box-shadow:0 0 0 3px rgba(20,66,123,.12)}
.zlg__eye{position:absolute;right:.45rem;width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:var(--ink-mute);display:grid;place-items:center;cursor:pointer;transition:background var(--dur-fast) var(--ease-out),color var(--dur-fast) var(--ease-out)}
.zlg__eye:hover{background:light-dark(#F4F5F8,var(--canvas-alt));color:var(--ink)}
.zlg__eye:focus-visible{outline:2px solid var(--burgundy);outline-offset:1px}
.zlg__eye .material-symbols-outlined{font-size:19px}
.zlg__row{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin:.25rem 0 1.25rem;font-size:12.5px;color:var(--ink-mute)}
.zlg__row label{display:inline-flex;align-items:center;gap:.5rem;cursor:pointer;user-select:none}
.zlg__row input[type="checkbox"]{accent-color:var(--burgundy);width:15px;height:15px;margin:0;cursor:pointer}
.zlg__helpbtn{border:0;background:none;padding:0;font-family:inherit;font-size:12.5px;font-weight:500;color:var(--burgundy);cursor:pointer}
.zlg__helpbtn:hover{text-decoration:underline}
.zlg__helpbtn:focus-visible{outline:2px solid var(--burgundy);outline-offset:2px;border-radius:4px}
.zlg__help{display:flex;align-items:flex-start;gap:.55rem;margin:-.35rem 0 1.25rem;padding:.72rem .85rem;border:1px solid light-dark(#E3E8F0,var(--rule));border-radius:var(--radius-md);background:light-dark(#F6F8FB,var(--paper-warm));font-size:12.5px;line-height:1.5;color:var(--ink-soft)}
.zlg__help .material-symbols-outlined{font-size:17px;color:var(--burgundy);flex-shrink:0;margin-top:1px}
.zlg__help code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;background:var(--wine-tint);color:var(--burgundy);padding:1px 4px;border-radius:4px}
.zlg__btn{display:inline-flex;align-items:center;justify-content:center;gap:.55rem;width:100%;border:0;border-radius:var(--radius-md);background:var(--button-blue);color:var(--ivory);font-family:var(--font-sans);font-size:.95rem;font-weight:600;letter-spacing:.01em;padding:.95rem 1.4rem;cursor:pointer;box-shadow:var(--shadow-cta);transition:background var(--dur-base) var(--ease-out),transform var(--dur-fast) var(--ease-out)}
.zlg__btn:hover:not(:disabled){background:var(--button-blue-hover)}
.zlg__btn:active:not(:disabled){transform:translateY(1px)}
.zlg__btn:focus-visible{outline:2px solid var(--burgundy);outline-offset:3px}
.zlg__btn:disabled{opacity:.65;cursor:default}
.zlg__btn .material-symbols-outlined{font-size:18px}
.zlg__err{display:flex;align-items:center;gap:.55rem;margin:0 0 1.15rem;font-size:13px;font-weight:500;color:light-dark(#9F2D3A,var(--danger));background:var(--danger-soft);border:1px solid var(--danger-border);border-radius:var(--radius-md);padding:.68rem .9rem}
.zlg__err .material-symbols-outlined{font-size:18px;flex-shrink:0;color:var(--error)}
.zlg__foot{display:flex;align-items:center;gap:.45rem;margin-top:1.35rem;padding-top:1.1rem;border-top:1px solid light-dark(#F0F1F5,var(--rule-soft));font-size:11.5px;color:var(--ink-mute)}
.zlg__foot .material-symbols-outlined{font-size:15px}
`;

/**
 * LoginGate — name + password. Verified server-side by the Netlify `login`
 * function: the admin (empty name) against ADMIN_PASSWORD, others by account; on success an HTTP-only
 * session cookie is set and `onSuccess` reveals the AdminSuite.
 */
export function LoginGate({ onSuccess }: { onSuccess: (session: Session) => void }) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPass, setShowPass] = React.useState(false);
  const [remember, setRemember] = React.useState(true);
  const [showHelp, setShowHelp] = React.useState(false);
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await login(username, password, remember);
    setBusy(false);
    if (r.session) onSuccess(r.session);
    else setError(r.error || 'Přihlášení se nepovedlo.');
  };

  return (
    <div className="zlg">
      <style>{CSS}</style>
      <div className="zlg__bg">
        <img src="/assets/images/night-prague.jpg" alt="" aria-hidden="true" />
      </div>
      <form className="zlg__card" onSubmit={submit}>
        <div className="zlg__brand">
          <span className="zlg__mark" aria-hidden="true"><span>z</span></span>
          <span>
            <span className="zlg__bname">zuza<i>.</i>control</span>
            <span className="zlg__bsub">PRAGUE TOURS</span>
          </span>
        </div>
        <div className="zlg__eyebrow">Control Center · interní sekce</div>
        <h1 className="zlg__title">Vítej <em>zpět</em>.</h1>
        <p className="zlg__sub">Zadej heslo a měj web, poptávky i obsah pod kontrolou.</p>

        {error && (
          <p className="zlg__err" role="alert">
            <span className="material-symbols-outlined" aria-hidden="true">error</span>
            <span>{error}</span>
          </p>
        )}

        <div className="zlg__field">
          <label htmlFor="zlg-user">Uživatelské jméno (správce nechá prázdné)</label>
          <div className="zlg__inputwrap">
            <input id="zlg-user" type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
        </div>

        <div className="zlg__field">
          <label htmlFor="zlg-pass">Přístupové heslo</label>
          <div className="zlg__inputwrap">
            <input
              id="zlg-pass"
              type={showPass ? 'text' : 'password'}
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Zadej heslo"
            />
            <button
              type="button"
              className="zlg__eye"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Skrýt heslo' : 'Zobrazit heslo'}
              aria-pressed={showPass}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {showPass ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <div className="zlg__row">
          <label>
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Zůstat přihlášen (12 h)
          </label>
          <button
            type="button"
            className="zlg__helpbtn"
            aria-expanded={showHelp}
            aria-controls="zlg-help"
            onClick={() => setShowHelp((v) => !v)}
          >
            Zapomenuté heslo?
          </button>
        </div>

        {showHelp && (
          <div id="zlg-help" className="zlg__help" role="note">
            <span className="material-symbols-outlined" aria-hidden="true">info</span>
            <span>
              Heslo správce je uloženo v nastavení webu na Netlify jako proměnná <code>ADMIN_PASSWORD</code>. Heslo pro Karlu mění správce v Nastavení.
            </span>
          </div>
        )}

        <button className="zlg__btn" type="submit" disabled={busy}>
          {busy ? 'Přihlašuji…' : 'Přihlásit se'}
          <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
        </button>
        <div className="zlg__foot">
          <span className="material-symbols-outlined" aria-hidden="true">lock</span>
          Chráněná sekce · jen pro správu webu
        </div>
      </form>
    </div>
  );
}

export default LoginGate;
