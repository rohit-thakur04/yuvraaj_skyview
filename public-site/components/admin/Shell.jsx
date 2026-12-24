'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/admin';
import { SunButton } from '../Buttons';
import { Lockup, Wave } from '../Logo';

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);
const links = [['/admin', 'Enquiries'], ['/admin/villas', 'Villas'], ['/admin/account', 'Account']];

export default function Shell({ children }) {
  const path = usePathname(), [me, setMe] = useState(undefined), [problem, setProblem] = useState(null), [toast, setToast] = useState(null), [fresh, setFresh] = useState(0), timer = useRef(0), note = useRef(null);
  const load = useCallback(() => api('/me').then((m) => { setMe(m); setProblem(null); }, (e) => { if (e.status === 401) { setMe(null); setProblem(null); } else setProblem(e.missing ? 'none' : e.message); }), []);
  useEffect(() => { load(); const out = () => setMe(null); window.addEventListener('seasky-signed-out', out); return () => window.removeEventListener('seasky-signed-out', out); }, [load]);
  const say = useCallback((text, bad) => { clearTimeout(timer.current); setToast({ text, bad }); timer.current = setTimeout(() => setToast(null), bad ? 9000 : 4000); }, []);
  useEffect(() => { const n = note.current; if (!n?.showPopover) return; if (n.matches(':popover-open')) n.hidePopover(); if (toast) n.showPopover(); }, [toast]); // a popover sits above an open side panel
  const value = useMemo(() => ({ ...me, say, setFresh }), [me, say]);

  if (me === undefined) return (
    <main className="adm-gate"><Lockup />{problem === 'none' ? <p>The admin is not connected to its backend yet. Set API_URL for this website, then rebuild it.</p>
      : problem ? <><p role="alert">{problem}</p><SunButton onClick={() => { setProblem(null); load(); }}>Try again</SunButton></> : <p className="adm-wait" role="status"><Wave />Opening the admin. If the server was asleep, this takes about a minute.</p>}</main>
  );
  if (!me) return <Login onDone={load} />;
  const out = async () => { try { await api('/logout', { method: 'POST' }); setMe(null); } catch (e) { say(e.message, true); } };
  return (
    <Ctx.Provider value={value}>
      <a className="skip" href="#admin">Skip to the content</a>
      <header className="adm-top on-dark">
        <Link href="/admin" className="adm-top__logo" aria-label="SeaSky admin"><Lockup /></Link>
        <nav aria-label="Admin">{links.map(([href, label]) => <Link key={href} href={href} aria-current={(href === '/admin' ? path === href : path.startsWith(href)) ? 'page' : undefined}>{label}{href === '/admin' && fresh > 0 && <span className="adm-badge num">{fresh}<span className="sr-only"> new</span></span>}</Link>)}</nav>
        <div className="adm-top__end"><a href="/" target="_blank" rel="noreferrer">View the website</a><button type="button" onClick={out}>Sign out</button></div>
      </header>
      <main id="admin" className="adm">{children}</main>
      <div ref={note} popover="manual" className="adm-toast" role="status" data-on={!!toast || undefined} data-bad={toast?.bad || undefined}>{toast?.text}</div>
    </Ctx.Provider>
  );
}

function Login({ onDone }) {
  const [busy, setBusy] = useState(false), [wrong, setWrong] = useState('');
  const go = async (e) => { e.preventDefault(); if (busy) return; const f = new FormData(e.currentTarget); setBusy(true); setWrong(''); try { await api('/login', { method: 'POST', body: Object.fromEntries(f) }); await onDone(); } catch (x) { setWrong(x.message); } setBusy(false); };
  return (
    <main className="adm-gate">
      <Lockup />
      <form onSubmit={go} className="adm-login">
        <h1 className="t-2">Sign in</h1>
        <label className="fld"><span>Email</span><input name="email" type="email" autoComplete="username" required autoFocus /></label>
        <label className="fld"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label>
        {wrong && <p className="adm-wrong" role="alert">{wrong}</p>}
        <SunButton type="submit" aria-busy={busy || undefined}>{busy ? 'Signing in' : 'Sign in'}</SunButton>
      </form>
    </main>
  );
}
