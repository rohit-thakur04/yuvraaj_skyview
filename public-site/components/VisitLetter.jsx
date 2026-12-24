'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { byEmail, byWhatsapp, check, names, send as post } from '@/lib/enquiry';
import { useShortlist } from '@/lib/shortlist';
import { SunButton, TideButton } from './Buttons';
import { Lockup, Wave } from './Logo';
import { useVillas } from './Villas';

const calm = (s) => (s.busy ? s : {}); // typing clears an old message, but not a letter on its way
const ANY = 'whenever suits you', FIELDS = ['name', 'phone', 'email'];

// The enquiry is a letter on the brand's own paper. It goes straight to SeaSky; if that fails, WhatsApp or email carry the same words.
export default function VisitLetter() {
  const { villas, getVilla } = useVillas(), id = useId(), form = useRef(null), q = useSearchParams(), saved = useShortlist();
  const [f, setF] = useState({ name: '', phone: '', email: '', note: '', people: '2', when: ANY }), [own, setOwn] = useState(null), [wrong, setWrong] = useState({}), [state, setState] = useState({}), done = useRef(null), [months, setMonths] = useState([]);
  // villas come from the link, or else from the shortlist, until someone changes them here
  const asked = (q.get('villas') ?? '').split(',').filter(getVilla), chosen = own ?? (asked.length ? asked : saved.filter(getVilla)), picked = villas.filter((v) => chosen.includes(v.slug));
  useEffect(() => { const d = new Date(); setMonths(Array.from({ length: 6 }, (_, i) => `in ${new Date(d.getFullYear(), d.getMonth() + i, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`)); }, []);

  const set = (k) => (e) => { const n = { ...f, [k]: e.target.value }; setF(n); setState(calm); if (wrong[k]) setWrong(check(n)); };
  const toggle = (slug) => { setOwn(chosen.includes(slug) ? chosen.filter((s) => s !== slug) : [...chosen, slug]); setState(calm); };
  const send = async () => {
    const bad = check(f); setWrong(bad); const first = FIELDS.find((k) => bad[k]);
    if (first) { setState({}); form.current.elements[first].focus(); return; }
    if (state.busy) return; setState({ busy: true });
    const r = await post({ ...f, villas: picked.map((v) => v.slug), leaf: form.current.elements.leaf.value });
    setState(r.ok ? { sent: true } : { failed: r.error ?? 'Your letter did not reach us. The connection may be down. You can try again, or send the same letter another way.' });
  };
  const words = () => ({ ...f, villas: picked.map((v) => v.name) });
  useEffect(() => { if (state.sent) { done.current.focus({ preventScroll: true }); done.current.scrollIntoView({ block: 'center' }); } }, [state.sent]);
  const box = (k, label, more) => <input name={k} aria-label={label} placeholder={label} value={f[k]} onChange={set(k)} aria-invalid={!!wrong[k] || undefined} aria-describedby={wrong[k] ? `${id}${k}` : undefined} className="letter__box" {...more} />;

  if (state.sent) return (
    <div className="letter letter--sent" ref={done} tabIndex={-1} role="status">
      <div className="letter__head"><Lockup /></div>
      <h2 className="t-2">Thank you, {f.name.trim()}</h2>
      <p className="t-lead">Your letter about {picked.length ? names(picked.map((v) => v.name)) : 'the villas'} has reached us. We will contact you on {f.phone.trim()}.</p>
      <Wave />
      <div className="letter__send"><TideButton href={byWhatsapp(words())}>Also say hello on WhatsApp</TideButton></div>
    </div>
  );
  return (
    <form ref={form} className="letter" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className="letter__head"><Lockup /></div>
      <p className="letter__line">Hello SeaSky, my name is {box('name', 'Your name', { autoComplete: 'name', required: true })}. I would like to see <strong>{picked.length ? names(picked.map((v) => v.name)) : 'the villas'}</strong>.</p>
      <fieldset className="letter__villas"><legend className="field__label">Choose as many as you like</legend>{villas.map((v) => <button key={v.slug} type="button" className="chip" aria-pressed={chosen.includes(v.slug)} onClick={() => toggle(v.slug)}><span>{v.name}</span></button>)}</fieldset>
      <p className="letter__line">There will be <select name="people" aria-label="How many people" value={f.people} onChange={set('people')} className="letter__box">{['1', '2', '3', '4', '5', '6 or more'].map((n) => <option key={n}>{n}</option>)}</select> of us and we could come <select name="when" aria-label="When you could come" value={f.when} onChange={set('when')} className="letter__box">{[ANY, ...months].map((m) => <option key={m}>{m}</option>)}</select>.</p>
      <p className="letter__line">You can reach me on {box('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', required: true })} or at {box('email', 'Email, if you like', { type: 'email', autoComplete: 'email' })}.</p>
      <label className="letter__note"><span className="field__label">Anything else we should know</span><textarea name="note" rows="3" value={f.note} onChange={set('note')} /></label>
      <div className="letter__wrong" role="alert">{FIELDS.map((k) => wrong[k] && <p key={k} id={`${id}${k}`}>{wrong[k]}</p>)}</div>
      <input name="leaf" tabIndex={-1} autoComplete="off" aria-hidden="true" className="letter__trap" />
      <div className="letter__send"><SunButton type="submit" aria-busy={state.busy || undefined}>{state.busy ? 'Sending your letter' : 'Send the letter'}</SunButton></div>
      <div role="status">
        {state.failed ? <div className="letter__failed"><p>{state.failed}</p><div className="letter__send"><TideButton href={byWhatsapp(words())}>Send it on WhatsApp</TideButton><TideButton href={byEmail(words())}>Send it by email</TideButton></div></div>
          : <p className="t-small">{state.busy ? 'This can take up to a minute.' : 'We keep your letter and contact details so that we can reply and arrange your visit.'}</p>}
      </div>
    </form>
  );
}
