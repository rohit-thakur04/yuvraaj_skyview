'use client';
import { useState } from 'react';
import { api } from '@/lib/admin';
import { SunButton } from '../Buttons';
import { useAdmin } from './Shell';

export default function Account() {
  const { email, say } = useAdmin(), [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false);
  const go = async (e) => { e.preventDefault(); if (busy) return; const el = e.currentTarget, { current, next, again } = Object.fromEntries(new FormData(el)); if (next !== again) { setWrong('The two new passwords are not the same.'); return; } setBusy(true); setWrong(''); try { await api('/password', { method: 'POST', body: { current, next } }); el.reset(); say('Password changed. Other devices are signed out.'); } catch (x) { setWrong(x.message); } setBusy(false); };
  return (
    <>
      <div className="adm-head"><div><h1 className="t-2">Account</h1><p>Signed in as {email}</p></div></div>
      <form className="card adm-form adm-narrow" onSubmit={go}><h2 className="t-3">Change your password</h2><input type="email" value={email} autoComplete="username" readOnly hidden />
        <label className="fld"><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /></label><label className="fld"><span>New password, at least 10 characters</span><input name="next" type="password" autoComplete="new-password" minLength={10} required /></label><label className="fld"><span>New password again</span><input name="again" type="password" autoComplete="new-password" required /></label>
        {wrong && <p className="adm-wrong" role="alert">{wrong}</p>}<div className="adm-do"><SunButton small type="submit" aria-busy={busy || undefined}>Change password</SunButton></div></form>
    </>
  );
}
