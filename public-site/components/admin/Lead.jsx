'use client';
import { useEffect, useState } from 'react';
import { api, dueWords, inDays, stamp, waNumber } from '@/lib/admin';
import { SunButton, TideButton } from '../Buttons';
import Panel from './Panel';
import { Sun } from './Enquiries';
import { useAdmin } from './Shell';

export function PersonForm({ from, villas, action, save, onCancel }) {
  const { sources } = useAdmin(), [f, setF] = useState({ name: '', phone: '', email: '', people: '', when: '', note: '', source: 'Phone', villas: [], ...from }), [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const go = async (e) => { e.preventDefault(); if (busy) return; setBusy(true); setWrong(''); try { await save({ name: f.name, phone: f.phone, email: f.email, people: f.people, when: f.when, note: f.note, villas: f.villas, ...(from ? {} : { source: f.source }) }); } catch (x) { setWrong(x.message); setBusy(false); } };
  return (
    <form className="adm-form" onSubmit={go}>
      <label className="fld"><span>Name</span><input {...bind('name')} required maxLength={100} /></label>
      <div className="two"><label className="fld"><span>Phone</span><input type="tel" {...bind('phone')} maxLength={30} /></label><label className="fld"><span>Email</span><input type="email" {...bind('email')} maxLength={150} /></label></div>
      <fieldset className="picks"><legend>Villas they asked about</legend>{villas.map((v) => <label key={v.id} className="tog"><input type="checkbox" checked={f.villas.includes(v.slug)} onChange={(e) => setF({ ...f, villas: e.target.checked ? [...f.villas, v.slug] : f.villas.filter((s) => s !== v.slug) })} />{v.name}</label>)}</fieldset>
      <div className="two"><label className="fld"><span>How many people</span><input {...bind('people')} maxLength={20} /></label><label className="fld"><span>When they can come</span><input {...bind('when')} maxLength={60} /></label></div>
      {!from && <label className="fld"><span>How they reached you</span><select {...bind('source')}>{sources.map((s) => <option key={s}>{s}</option>)}</select></label>}
      <label className="fld"><span>What they said</span><textarea rows="4" {...bind('note')} maxLength={3000} /></label>
      {wrong && <p className="adm-wrong" role="alert">{wrong}</p>}
      <div className="adm-do"><SunButton small type="submit" aria-busy={busy || undefined}>{action}</SunButton>{onCancel && <TideButton small onClick={onCancel}>Cancel</TideButton>}</div>
    </form>
  );
}

const story = (x) => ({ created: x.body === 'Website' ? 'Letter sent from the website' : `Added by hand (${x.body})`, stage: `Moved from ${x.body}`, follow: x.body ? `Follow-up set for ${dueWords(x.body)}` : 'Follow-up removed', note: x.body })[x.kind];

export default function Lead({ id, villas, nameOf, onChange, onGone, onClose }) {
  const { stages, say } = useAdmin(), [e, setE] = useState(null), [failed, setFailed] = useState(''), [edit, setEdit] = useState(false), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api(`/enquiries/${id}`).then(setE, (x) => setFailed(x.message)); }, [id]);
  const take = (n) => { setE(n); onChange(n); };
  const patch = async (body, done) => { try { take(await api(`/enquiries/${id}`, { method: 'PATCH', body })); say(done); } catch (x) { say(x.message, true); } };
  const addNote = async (x) => { x.preventDefault(); if (busy || !note.trim()) return; setBusy(true); try { take(await api(`/enquiries/${id}/notes`, { method: 'POST', body: { note } })); setNote(''); } catch (y) { say(y.message, true); } setBusy(false); };
  const remove = async () => { if (!window.confirm(`Delete the enquiry from ${e.name} and its whole history? This cannot be undone.`)) return; try { await api(`/enquiries/${id}`, { method: 'DELETE' }); say('Enquiry deleted'); onGone(id); } catch (x) { say(x.message, true); } };
  if (!e) return <Panel title="Enquiry" onClose={onClose}><p role={failed ? 'alert' : 'status'}>{failed || 'Loading'}</p></Panel>;
  const hello = `Hello ${e.name}, this is SeaSky Royal Beach Villa. Thank you for asking about ${e.villas.length ? e.villas.map(nameOf).join(', ') : 'our villas'}.`;
  return (
    <Panel title={e.name} onClose={onClose}>
      <label className="fld stage-pick"><span>Stage</span><span className="stage-pick__in"><Sun stages={stages} stage={e.stage} /><select value={e.stage} onChange={(x) => patch({ stage: x.target.value }, 'Stage changed')}>{stages.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></span></label>
      {edit ? <PersonForm from={e} villas={villas} action="Save details" onCancel={() => setEdit(false)} save={async (b) => { take(await api(`/enquiries/${id}`, { method: 'PATCH', body: b })); setEdit(false); say('Details saved'); }} /> : (
        <>
          <div className="adm-do">{e.phone && <><TideButton small href={`https://wa.me/${waNumber(e.phone)}?text=${encodeURIComponent(hello)}`}>WhatsApp</TideButton><TideButton small href={`tel:${e.phone.replace(/[^\d+]/g, '')}`}>Call</TideButton></>}{e.email && <TideButton small href={`mailto:${e.email}?subject=${encodeURIComponent('Your visit to SeaSky')}`}>Email</TideButton>}</div>
          <dl className="facts">{[['Phone', e.phone], ['Email', e.email], ['Villas', e.villas.map(nameOf).join(', ') || 'Any villa'], ['People', e.people], ['Can come', e.when], ['Came through', e.source], ['Received', stamp(e.created_at)], ['Their note', e.note]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button type="button" className="adm-link" onClick={() => setEdit(true)}>Edit these details</button>
        </>
      )}
      <div className="follow"><label className="fld"><span>Next follow-up</span><input type="date" value={e.follow_up ?? ''} onChange={(x) => { if (x.target.value === '' || x.target.value > '2000') patch({ follow_up: x.target.value || null }, x.target.value ? 'Follow-up set' : 'Follow-up removed'); }} /></label>{[['Tomorrow', 1], ['In 3 days', 3], ['In a week', 7]].map(([t, n]) => <button key={n} type="button" className="tog" onClick={() => patch({ follow_up: inDays(n) }, `Follow-up set for ${dueWords(inDays(n))}`)}>{t}</button>)}</div>
      <form className="adm-form" onSubmit={addNote}><label className="fld"><span>Add a note</span><textarea rows="3" value={note} onChange={(x) => setNote(x.target.value)} maxLength={3000} placeholder="What was said, and what happens next" /></label><div className="adm-do"><SunButton small type="submit" disabled={!note.trim()} aria-busy={busy || undefined}>Save note</SunButton></div></form>
      <h3 className="adm-sub">History</h3>
      <ol className="story">{e.events.toReversed().map((x) => <li key={x.id} data-kind={x.kind}><p>{story(x)}</p><span className="t-small">{stamp(x.at)}{x.by && ` by ${x.by}`}</span></li>)}</ol>
      <button type="button" className="adm-link adm-link--bad" onClick={remove}>Delete this enquiry</button>
    </Panel>
  );
}
