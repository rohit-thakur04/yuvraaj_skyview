'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ago, api, due, dueWords, saveCsv } from '@/lib/admin';
import { SunButton, TideButton } from '../Buttons';
import Lead, { PersonForm } from './Lead';
import Panel from './Panel';
import { useAdmin } from './Shell';

// The sun climbs with an enquiry: it is on the horizon when a letter arrives and at its highest once a villa is booked
export const Sun = ({ stages, stage }) => { const i = stages.findIndex((s) => s.key === stage), top = stages.length - 2; return <span className="adm-sun" aria-hidden="true"><i style={{ '--h': stage === 'closed' ? -0.6 : i / top }} /></span>; };

export default function Enquiries() {
  const { stages, say, setFresh } = useAdmin(), [list, setList] = useState(null), [villas, setVillas] = useState([]), [open, setOpen] = useState(null), [adding, setAdding] = useState(false), [failed, setFailed] = useState('');
  const [q, setQ] = useState(''), [villa, setVilla] = useState(''), [dueOnly, setDueOnly] = useState(false), [view, setView] = useState('board'), [tab, setTab] = useState('new'), [over, setOver] = useState(null), moving = useRef(0);

  const load = useCallback(async () => { const at = moving.current; try { const l = await api('/enquiries'); if (at === moving.current) setList(l); setFailed(''); } catch (e) { setFailed(e.message); } }, []);
  useEffect(() => { load(); api('/villas').then(setVillas, () => {}); const id = setInterval(() => { if (!document.hidden) load(); }, 60000), back = () => { if (!document.hidden) load(); }; document.addEventListener('visibilitychange', back); return () => { clearInterval(id); document.removeEventListener('visibilitychange', back); }; }, [load]);
  useEffect(() => { if (list) setFresh(list.filter((e) => e.stage === 'new').length); }, [list, setFresh]);

  const nameOf = useCallback((slug) => villas.find((v) => v.slug === slug)?.name ?? slug, [villas]);
  const isDue = (e) => e.follow_up && due(e.follow_up) <= 0 && !['booked', 'closed'].includes(e.stage);
  const shown = useMemo(() => { const t = q.trim().toLowerCase(), digits = t.replace(/\D/g, ''); return (list ?? []).filter((e) => (!t || `${e.name} ${e.email} ${e.phone} ${e.note}`.toLowerCase().includes(t) || (digits.length > 3 && e.phone.replace(/\D/g, '').includes(digits))) && (!villa || e.villas.includes(villa)) && (!dueOnly || isDue(e))); }, [list, q, villa, dueOnly]);
  const dueCount = (list ?? []).filter(isDue).length;

  const put = (e) => { moving.current++; const { events, ...rest } = e; setList((l) => (l.some((x) => x.id === e.id) ? l.map((x) => (x.id === e.id ? rest : x)) : [rest, ...l])); };
  const move = async (id, stage) => {
    const was = list.find((e) => e.id === id); if (!was || was.stage === stage) return; put({ ...was, stage });
    try { put(await api(`/enquiries/${id}`, { method: 'PATCH', body: { stage } })); say(`${was.name}: ${stages.find((s) => s.key === stage).label}`); } catch (e) { put(was); say(e.message, true); }
  };
  const csv = () => saveCsv([['Received', 'Name', 'Phone', 'Email', 'Villas', 'People', 'When', 'Stage', 'Follow up', 'Source', 'Note'], ...shown.map((e) => [new Date(e.created_at).toLocaleString('en-IN'), e.name, e.phone, e.email, e.villas.map(nameOf).join(', '), e.people, e.when, stages.find((s) => s.key === e.stage)?.label, e.follow_up, e.source, e.note])], 'seasky-enquiries.csv');

  if (!list) return <p className="adm-empty" role={failed ? 'alert' : 'status'}>{failed || 'Loading the enquiries'}{failed && <TideButton small onClick={load}>Try again</TideButton>}</p>;
  const about = (e) => (e.villas.length ? e.villas.map(nameOf).join(', ') : 'Any villa');
  const card = (e) => (
    <li key={e.id}>
      <button type="button" className="lead" draggable onDragStart={(x) => { x.dataTransfer.setData('text/plain', e.id); x.dataTransfer.effectAllowed = 'move'; }} onClick={() => setOpen(e.id)}>
        <strong>{e.name}</strong><span>{about(e)}</span>
        {e.follow_up && !['booked', 'closed'].includes(e.stage) && <span className="lead__due" data-late={due(e.follow_up) < 0 || undefined} data-now={due(e.follow_up) === 0 || undefined}>{due(e.follow_up) < 0 ? 'Was due' : 'Follow up'} {dueWords(e.follow_up)}</span>}
        <span className="lead__foot"><span>{e.source}</span><span>{ago(e.created_at)}</span></span>
      </button>
    </li>
  );
  return (
    <>
      <div className="adm-head"><h1 className="t-2">Enquiries</h1><div className="adm-head__do"><TideButton small onClick={csv} disabled={!shown.length}>Download list</TideButton><SunButton small onClick={() => setAdding(true)}>Add an enquiry</SunButton></div></div>
      {failed && <p className="adm-wrong" role="alert">This list may be out of date. {failed}</p>}
      <div className="adm-bar">
        <label className="fld fld--grow"><span>Search</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone or email" /></label>
        <label className="fld"><span>Villa</span><select value={villa} onChange={(e) => setVilla(e.target.value)}><option value="">All villas</option>{villas.map((v) => <option key={v.id} value={v.slug}>{v.name}</option>)}</select></label>
        <button type="button" className="tog" aria-pressed={dueOnly} onClick={() => setDueOnly(!dueOnly)}>Follow up now ({dueCount})</button>
        <div className="adm-view" role="group" aria-label="Show as">{[['board', 'Board'], ['list', 'List']].map(([k, t]) => <button key={k} type="button" className="tog" aria-pressed={view === k} onClick={() => setView(k)}>{t}</button>)}</div>
      </div>
      {!list.length ? <p className="adm-empty">No enquiries yet. Letters sent from the website appear here by themselves. You can also add someone who phoned or walked in.</p>
        : !shown.length ? <p className="adm-empty">Nobody matches this search.<TideButton small onClick={() => { setQ(''); setVilla(''); setDueOnly(false); }}>Show everyone</TideButton></p>
        : view === 'board' ? (
          <>
            <label className="fld board-pick"><span>Stage</span><select value={tab} onChange={(e) => setTab(e.target.value)}>{stages.map((s) => <option key={s.key} value={s.key}>{s.label} ({shown.filter((e) => e.stage === s.key).length})</option>)}</select></label>
            <div className="board" tabIndex={0} role="region" aria-label="Enquiries by stage">
              {stages.map((s) => { const set = shown.filter((e) => e.stage === s.key); return (
                <section key={s.key} className="col" data-tab={tab === s.key || undefined} data-over={over === s.key || undefined} aria-label={s.label}
                  onDragOver={(e) => { e.preventDefault(); setOver(s.key); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }} onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), s.key); }}>
                  <h2 className="col__top"><Sun stages={stages} stage={s.key} /><span>{s.label}</span><span className="num">{set.length}</span></h2>
                  <ul>{set.map(card)}</ul>
                </section>); })}
            </div>
          </>
        ) : (
          <div className="adm-scroll"><table className="adm-table">
            <thead><tr>{['Name', 'Villas', 'Stage', 'Follow up', 'Source', 'Received'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{shown.map((e) => <tr key={e.id}><td><button type="button" className="adm-link" onClick={() => setOpen(e.id)}>{e.name}</button><span className="t-small">{e.phone || e.email}</span></td><td>{about(e)}</td>
              <td><select aria-label={`Stage of ${e.name}`} value={e.stage} onChange={(x) => move(e.id, x.target.value)}>{stages.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></td>
              <td>{e.follow_up ? dueWords(e.follow_up) : 'None set'}</td><td>{e.source}</td><td>{ago(e.created_at)}</td></tr>)}</tbody>
          </table></div>
        )}
      {open && <Lead key={open} id={open} villas={villas} nameOf={nameOf} onChange={put} onGone={(id) => { moving.current++; setList((l) => l.filter((e) => e.id !== id)); setOpen(null); }} onClose={() => setOpen(null)} />}
      {adding && <Panel title="Add an enquiry" onClose={() => setAdding(false)}><PersonForm villas={villas} action="Add enquiry" save={async (b) => { put(await api('/enquiries', { method: 'POST', body: b })); setAdding(false); say(`${b.name} added`); }} /></Panel>}
    </>
  );
}
