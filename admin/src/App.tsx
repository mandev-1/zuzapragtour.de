import React from 'react';
import { AdminSuite } from './components/admin/AdminSuite';
import { LoginGate } from './components/LoginGate';
import { checkSession, logout, listArticles, saveArticle, deleteArticle, type Session } from './lib/api';

/**
 * App — auth flow + the journal admin.
 *  null  → checking session (splash)
 *  false → show LoginGate
 *  session → show AdminSuite (Zuza Control Center); lead_agent sees only Klienti
 */
export default function App() {
  const [authed, setAuthed] = React.useState<Session | false | null>(null);

  React.useEffect(() => {
    checkSession().then((s) => setAuthed(s || false));
  }, []);

  const handleLogout = async () => {
    await logout();
    setAuthed(false);
  };

  if (authed === null) {
    return (
      <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: 'var(--canvas)', fontFamily: 'var(--font-sans)', color: 'var(--ink-mute)', fontSize: 13 }}>
        Načítá se…
      </div>
    );
  }

  if (!authed) return <LoginGate onSuccess={setAuthed} />;

  if (authed.role !== 'admin') return <AdminSuite session={authed} onLogout={handleLogout} />;

  return <AdminSuite session={authed} onLogout={handleLogout} load={listArticles} save={saveArticle} remove={deleteArticle} />;
}
