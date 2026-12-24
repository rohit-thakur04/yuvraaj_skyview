'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, updateSite } from '@/lib/admin';
import { price } from '@/lib/format';
import { collectionOrder, collections } from '@/lib/collections';
import { RingButton, SunButton, TideButton } from '../Buttons';
import Panel from './Panel';
import { useAdmin } from './Shell';

const DRAFT = { beds: 3, baths: 3, built: 0, plot: 10000, price: 0, status: 'Available' };
const LATE = 'Saved. The website could not be refreshed now and will catch up within an hour.';

export default function VillaList() {
  const { statuses, say } = useAdmin(), router = useRouter(), [list, setList] = useState(null), [failed, setFailed] = useState(''), [adding, setAdding] = useState(false), [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(() => { setFailed(''); return api('/villas').then(setList, (e) => setFailed(e.message)); }, []); useEffect(() => { load(); }, [load]);
  const live = async (done) => say((await updateSite()) ? done : LATE);
  const patch = async (v, body, done) => { try { const n = await api(`/villas/${v.id}`, { method: 'PATCH', body }); setList((l) => l.map((x) => (x.id === v.id ? n : x))); await live(done); } catch (e) { say(e.message, true); } };
  const shift = async (i, by) => { const was = list, l = [...list], [v] = l.splice(i, 1); l.splice(i + by, 0, v); setList(l); try { await api('/villas/order', { method: 'POST', body: { ids: l.map((x) => x.id) } }); await live(`${v.name} moved`); } catch (e) { setList(was); say(e.message, true); } };
  const add = async (e) => { e.preventDefault(); if (busy) return; const f = Object.fromEntries(new FormData(e.currentTarget)); setBusy(true); setWrong(''); try { const v = await api('/villas', { method: 'POST', body: { ...DRAFT, ...f } }); router.push(`/admin/villas/${v.id}`); } catch (x) { setWrong(x.message); setBusy(false); } };
  if (!list) return <p className="adm-empty" role={failed ? 'alert' : 'status'}>{failed || 'Loading the villas'}{failed && <TideButton small onClick={load}>Try again</TideButton>}</p>;
  const on = list.filter((v) => v.published).length;
  return (
    <>
      <div className="adm-head"><div><h1 className="t-2">Villas</h1><p>{on} on the website{list.length > on && `, ${list.length - on} hidden`}. They appear there in this order.</p></div><div className="adm-head__do"><SunButton small onClick={() => setAdding(true)}>Add a villa</SunButton></div></div>
      {!list.length && <p className="adm-empty">No villas yet. Add the first one, give it photos and a price, then show it on the website.</p>}
      <ul className="vlist">
        {list.map((v, i) => { const pic = v.photos.find((p) => p.role === 'day') ?? v.photos[0]; return (
          <li key={v.id} className="vrow" data-off={!v.published || undefined}>
            <Link href={`/admin/villas/${v.id}`} className="vrow__pic" tabIndex={-1} aria-hidden="true">{pic && <img src={pic.src} alt="" loading="lazy" />}</Link>
            <div className="vrow__name"><Link href={`/admin/villas/${v.id}`} className="t-3">{v.name}</Link><span className="t-small">{collections[v.collection].where}, {v.beds} bedrooms, {v.price ? price(v.price) : 'no price yet'}</span></div>
            <label className="fld"><span>Availability</span><select value={v.status} onChange={(e) => patch(v, { status: e.target.value }, `${v.name}: ${e.target.value}`)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
            <button type="button" role="switch" aria-checked={v.published} aria-label={`Show ${v.name} on the website`} className="sw" onClick={() => patch(v, { published: !v.published }, v.published ? `${v.name} is hidden` : `${v.name} is on the website`)}><i /><span aria-hidden="true">{v.published ? 'On website' : 'Hidden'}</span></button>
            <div className="vrow__move"><RingButton small icon="up" label={`Move ${v.name} up`} disabled={!i} onClick={() => shift(i, -1)} /><RingButton small icon="down" label={`Move ${v.name} down`} disabled={i === list.length - 1} onClick={() => shift(i, 1)} /></div>
          </li>); })}
      </ul>
      {adding && <Panel title="Add a villa" onClose={() => setAdding(false)}><form className="adm-form" onSubmit={add}><label className="fld"><span>Name</span><input name="name" required maxLength={60} autoFocus /></label><label className="fld"><span>Part of the site</span><select name="collection">{collectionOrder.map((k) => <option key={k} value={k}>{collections[k].name}: {collections[k].where.toLowerCase()}</option>)}</select></label><p className="t-small">It stays hidden until you add photos and details and turn it on.</p>{wrong && <p className="adm-wrong" role="alert">{wrong}</p>}<div className="adm-do"><SunButton small type="submit" aria-busy={busy || undefined}>Add and fill in details</SunButton></div></form></Panel>}
    </>
  );
}
