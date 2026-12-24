'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, shrink, updateSite } from '@/lib/admin';
import { collectionOrder, collections } from '@/lib/collections';
import { RingButton, SunButton, TideButton } from '../Buttons';
import PlanEditor from './PlanEditor';
import { useAdmin } from './Shell';

const LATE = 'Saved. The website could not be refreshed now and will catch up within an hour.';
const KEYS = ['name', 'slug', 'marathi', 'meaning', 'collection', 'beds', 'baths', 'built', 'plot', 'price', 'status', 'at', 'line', 'about', 'features', 'plan', 'published'];
const formOf = (v) => ({ ...Object.fromEntries(KEYS.map((k) => [k, v[k]])), features: v.features.join('\n') });

export default function VillaEditor({ id }) {
  const { statuses, say } = useAdmin(), router = useRouter(), [v, setV] = useState(null), [f, setF] = useState(null), [failed, setFailed] = useState(''), [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api(`/villas/${id}`).then((x) => { setV(x); setF(formOf(x)); }, (e) => setFailed(e.message)); }, [id]);
  const changed = v && f && JSON.stringify(f) !== JSON.stringify(formOf(v));
  useEffect(() => { if (!changed) return; const stay = (e) => e.preventDefault(); window.addEventListener('beforeunload', stay); return () => window.removeEventListener('beforeunload', stay); }, [changed]);
  if (!f) return <p className="adm-empty" role={failed ? 'alert' : 'status'}>{failed || 'Loading the villa'}</p>;

  const set = (k, x) => setF((o) => ({ ...o, [k]: x })), bind = (k) => ({ value: f[k], onChange: (e) => set(k, e.target.value) });
  const live = async (done) => say((await updateSite()) ? done : LATE);
  const save = async (extra) => {
    if (busy) return; setBusy(true); setWrong('');
    try { const n = await api(`/villas/${id}`, { method: 'PATCH', body: { ...f, ...extra, features: f.features.split('\n') } }); setV(n); setF(formOf(n)); await live(n.published ? 'Saved. The website is up to date.' : 'Saved. This villa is still hidden.'); } catch (e) { setWrong(e.message); }
    setBusy(false);
  };
  const remove = async () => { if (!window.confirm(`Delete ${v.name} with its photos and plan? This cannot be undone. To take it off the website for a while, hide it instead.`)) return; try { await api(`/villas/${id}`, { method: 'DELETE' }); await live(`${v.name} deleted`); router.push('/admin/villas'); } catch (e) { say(e.message, true); } };
  const back = (e) => { if (changed && !window.confirm('Leave without saving your changes?')) e.preventDefault(); };
  const field = (k, label, more = {}, help) => <label className="fld"><span>{label}</span><input {...bind(k)} {...more} />{help && <small>{help}</small>}</label>;
  const n = (more) => ({ type: 'number', inputMode: 'decimal', min: 0, ...more });
  return (
    <form className="ved" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
      <div className="adm-head"><div><Link href="/admin/villas" onClick={back} className="adm-link">All villas</Link><h1 className="t-2">{v.name}</h1></div>{v.published && <div className="adm-head__do"><a href={`/villas/${v.slug}`} target="_blank" rel="noreferrer" className="adm-link">See its page</a></div>}</div>

      <Photos villa={v} onChange={async (x, done) => { setV(x); if (x.published) await live(done); else say(done); }} />

      <section className="card"><h2 className="t-3">Details</h2>
        <div className="grid">
          {field('name', 'Name', { maxLength: 60 })}{field('marathi', 'Name in Marathi', { lang: 'mr', maxLength: 60 })}{field('meaning', 'What the name means', { maxLength: 80 })}
          <label className="fld"><span>Part of the site</span><select {...bind('collection')}>{collectionOrder.map((k) => <option key={k} value={k}>{collections[k].name}: {collections[k].where.toLowerCase()}</option>)}</select></label>
          <label className="fld"><span>Availability</span><select {...bind('status')}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
          {field('price', 'Price in crore rupees', n({ step: 0.05 }), 'Write 3.9 for ₹3.90 Cr')}
          {field('beds', 'Bedrooms', n({ step: 1 }))}{field('baths', 'Bathrooms', n({ step: 1 }))}{field('built', 'Built-up area in sq ft', n({ step: 1 }))}{field('plot', 'Plot in sq ft', n({ step: 1 }), 'Use 0 to leave it out')}
          {field('slug', 'Page address', { maxLength: 60 }, `The page is at /villas/${f.slug || '…'}. Changing it breaks old links.`)}
        </div>
      </section>

      <section className="card"><h2 className="t-3">Description</h2>
        {field('line', 'One line', { maxLength: 200 }, 'The large sentence at the top of its page')}
        <label className="fld"><span>Full description</span><textarea rows="6" {...bind('about')} maxLength={3000} /></label>
        <label className="fld"><span>Features, one on each line</span><textarea rows="5" {...bind('features')} /></label>
      </section>

      <section className="card"><h2 className="t-3">Place on the map</h2><p className="t-small">Click the picture where the villa stands, or type its position.</p>
        <div className="spotmap" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); set('at', [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100].map((x) => +x.toFixed(1))); }}><img src="/place/aerial.webp" alt="The shore from the air" /><span className="spotmap__pin" style={{ left: `${f.at[0]}%`, top: `${f.at[1]}%` }}>{f.name}</span></div>
        <div className="two">{['From the left, in percent', 'From the top, in percent'].map((t, i) => <label key={t} className="fld"><span>{t}</span><input {...n({ step: 0.5, max: 100 })} value={f.at[i]} onChange={(e) => set('at', f.at.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}</div>
      </section>

      <PlanEditor key={v.updated_at} name={f.name} plan={f.plan} onChange={(plan) => set('plan', plan)} />

      <section className="card card--end"><button type="button" className="adm-link adm-link--bad" onClick={remove}>Delete this villa</button></section>
      <div className="savebar">
        <p role="status">{wrong ? <span className="adm-wrong">{wrong}</span> : changed ? 'You have unsaved changes.' : v.published ? 'On the website.' : 'Hidden from the website.'}</p>
        <TideButton small onClick={() => save({ published: !v.published })}>{v.published ? 'Hide from website' : 'Save and show on website'}</TideButton>
        <SunButton small type="submit" disabled={!changed} aria-busy={busy || undefined}>{busy ? 'Saving' : 'Save changes'}</SunButton>
      </div>
    </form>
  );
}

const ROLES = [['', 'In the gallery'], ['day', 'Daytime, first picture'], ['evening', 'Evening picture']];
function Photos({ villa: v, onChange }) {
  const { say } = useAdmin(), pick = useRef(null), [left, setLeft] = useState(0), [over, setOver] = useState(false), at = `/villas/${v.id}/photos`;
  const act = async (run, done) => { try { await onChange(await run(), done); } catch (e) { say(e.message, true); } };
  const upload = async (files) => {
    const all = [...files].filter((x) => x.type.startsWith('image/')); if (!all.length || left) return; let last, bad;
    for (const [i, x] of all.entries()) { setLeft(all.length - i); try { last = await api(at, { method: 'POST', body: await shrink(x) }); } catch (e) { bad = e.message; } }
    setLeft(0); if (pick.current) pick.current.value = ''; if (last) await onChange(last, 'Photos added'); if (bad) say(bad, true);
  };
  const shift = (i, by) => act(() => { const ids = v.photos.map((p) => p.id), [x] = ids.splice(i, 1); ids.splice(i + by, 0, x); return api(`${at}/order`, { method: 'POST', body: { ids } }); }, 'Order changed');
  return (
    <section className="card" data-over={over || undefined} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }} onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}>
      <div className="card__top"><div><h2 className="t-3">Photos</h2><p className="t-small">Changes here are saved at once. The daytime and evening pictures open the villa’s page and its card.</p></div><TideButton small onClick={() => pick.current.click()} aria-busy={left > 0 || undefined}>{left ? `Uploading, ${left} to go` : 'Add photos'}</TideButton><input ref={pick} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} /></div>
      {!v.photos.length && <p className="adm-empty">No photos yet. Drop some here or press Add photos. Wide ones, 2,000 pixels or more, look best.</p>}
      <ul className="shots">
        {v.photos.map((p, i) => (
          <li key={p.id} className="shot">
            <img src={p.src} alt={p.caption} loading="lazy" />
            <label className="fld"><span>Caption</span><input key={p.caption} defaultValue={p.caption} maxLength={140} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} onBlur={(e) => { const caption = e.target.value.trim(); if (caption !== p.caption) act(() => api(`${at}/${p.id}`, { method: 'PATCH', body: { caption } }), 'Caption saved'); }} /></label>
            <label className="fld"><span>Used as</span><select value={p.role} onChange={(e) => act(() => api(`${at}/${p.id}`, { method: 'PATCH', body: { role: e.target.value } }), 'Photo updated')}>{ROLES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
            <div className="shot__do"><RingButton small icon="left" label={`Move photo ${i + 1} earlier`} disabled={!i} onClick={() => shift(i, -1)} /><RingButton small icon="right" label={`Move photo ${i + 1} later`} disabled={i === v.photos.length - 1} onClick={() => shift(i, 1)} /><button type="button" className="adm-link adm-link--bad" aria-label={`Delete photo ${i + 1}`} onClick={() => { if (window.confirm('Delete this photo?')) act(() => api(`${at}/${p.id}`, { method: 'DELETE' }), 'Photo deleted'); }}>Delete</button></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
