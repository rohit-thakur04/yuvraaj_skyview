'use client';
import { useEffect, useMemo, useState } from 'react';
import { markOpened } from '@/lib/motion';
import FloorPlan from '../villa/FloorPlan';
import { TideButton } from '../Buttons';
import '@/styles/villas.css';

// Rooms are typed as a corner and a size, in metres. The website works out walls, windows and doors from that.
const r2 = (n) => +n.toFixed(2), toRow = ([name, a, b, c, d, open]) => ({ name, x: a, z: b, w: r2(c - a), d: r2(d - b), open: open === 'open' });
const toBox = (r) => { const [x, z, w, d] = ['x', 'z', 'w', 'd'].map((k) => (r[k] === '' ? NaN : Number(r[k]))); return [x, z, r2(x + w), r2(z + d)]; };
const read = (plan) => plan.map((f) => ({ ...f, rooms: f.rooms.map(toRow), terrace: f.terrace && toRow(['', ...f.terrace]), pool: f.pool && toRow(['', ...f.pool]) }));
const write = (rows) => rows.map((f) => ({ ...f, rooms: f.rooms.map((r) => [r.name, ...toBox(r), ...(r.open ? ['open'] : [])]), terrace: f.terrace ? toBox(f.terrace) : undefined, pool: f.pool ? toBox(f.pool) : undefined }));
const good = (b) => b.every(Number.isFinite) && b[2] - b[0] >= 0.5 && b[3] - b[1] >= 0.5;
const NAMES = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor', 'Fifth floor'], NEXT = { x: 0, z: 0, w: 4, d: 4 };

export default function PlanEditor({ name, plan, onChange }) {
  const [rows, setRows] = useState(() => read(plan)); useEffect(() => { markOpened(); }, []);
  const put = (n) => { setRows(n); onChange(JSON.parse(JSON.stringify(write(n)))); }, floor = (i, p) => put(rows.map((f, k) => (k === i ? { ...f, ...p } : f)));
  const drawn = useMemo(() => { const p = write(rows); return p.length && p.every((f) => f.rooms.length && f.rooms.every((r) => r[0].trim() && good(r.slice(1, 5))) && (!f.terrace || good(f.terrace)) && (!f.pool || good(f.pool)) && (!f.roundPool || f.roundPool.every((n) => n !== '' && Number.isFinite(+n)))) ? p.map((f) => ({ ...f, roundPool: f.roundPool?.map(Number) })) : null; }, [rows]);
  const nums = (row, set, label) => [['x', 'left edge'], ['z', 'back edge'], ['w', 'width'], ['d', 'depth']].map(([k, t]) => <td key={k}><input type="number" step="0.1" value={row[k] ?? ''} aria-label={`${label}, ${t}`} onChange={(e) => set({ ...row, [k]: e.target.value })} /></td>);
  return (
    <section className="card">
      <h2 className="t-3">Floor plan</h2>
      <p className="t-small">Optional. Measure in metres from any one point: how far each room starts to the right (left edge) and towards the sea (back edge), then its width and depth. Walls, windows and doors are drawn for you.</p>
      {rows.map((f, i) => { const set = (k, r) => floor(i, { rooms: f.rooms.map((x, n) => (n === k ? r : x)) }); return (
        <div key={i} className="flr">
          <div className="flr__top"><label className="fld"><span>Floor</span><input value={f.name} maxLength={40} onChange={(e) => floor(i, { name: e.target.value })} /></label><button type="button" className="adm-link adm-link--bad" onClick={() => { if (window.confirm(`Remove ${f.name} from the plan?`)) put(rows.filter((_, k) => k !== i)); }}>Remove floor</button></div>
          <div className="adm-scroll"><table className="adm-table rooms"><thead><tr>{['Room', 'Left edge', 'Back edge', 'Width', 'Depth', 'Open air', ''].map((h, k) => <th key={k} scope="col">{h || <span className="sr-only">Remove</span>}</th>)}</tr></thead><tbody>
            {f.rooms.map((r, k) => <tr key={k}><td><input value={r.name} maxLength={40} aria-label={`Name of room ${k + 1}`} onChange={(e) => set(k, { ...r, name: e.target.value })} /></td>{nums(r, (x) => set(k, x), r.name || `Room ${k + 1}`)}<td><input type="checkbox" checked={r.open} aria-label={`${r.name} is in the open air`} onChange={(e) => set(k, { ...r, open: e.target.checked })} /></td><td><button type="button" className="adm-link adm-link--bad" aria-label={`Remove ${r.name}`} onClick={() => floor(i, { rooms: f.rooms.filter((_, n) => n !== k) })}>Remove</button></td></tr>)}
            {i === 0 && [['terrace', 'Terrace around the house'], ['pool', 'Pool']].map(([k, t]) => f[k] && <tr key={k}><td>{t}</td>{nums(f[k], (x) => floor(i, { [k]: x }), t)}<td /><td><button type="button" className="adm-link adm-link--bad" aria-label={`Remove ${t}`} onClick={() => floor(i, { [k]: undefined })}>Remove</button></td></tr>)}
            {i === 0 && f.roundPool && <tr><td>Round pool: centre and radius</td>{[0, 1, 2].map((n) => <td key={n}><input type="number" step="0.1" value={f.roundPool[n]} aria-label={['Round pool, centre from the left', 'Round pool, centre from the back', 'Round pool, radius'][n]} onChange={(e) => floor(i, { roundPool: f.roundPool.map((x, m) => (m === n ? e.target.value : x)) })} /></td>)}<td /><td /><td><button type="button" className="adm-link adm-link--bad" aria-label="Remove round pool" onClick={() => floor(i, { roundPool: undefined })}>Remove</button></td></tr>}
          </tbody></table></div>
          <div className="adm-do"><button type="button" className="tog" onClick={() => { const l = f.rooms.at(-1); floor(i, { rooms: [...f.rooms, { name: '', ...NEXT, ...(l ? { x: r2(+l.x + +l.w || 0), z: l.z } : {}), open: false }] }); }}>Add a room</button>{i === 0 && !f.pool && !f.roundPool && <button type="button" className="tog" onClick={() => floor(i, { pool: { x: 0, z: 6, w: 8, d: 3 } })}>Add a pool</button>}{i === 0 && !f.terrace && <button type="button" className="tog" onClick={() => floor(i, { terrace: { x: -2, z: -2, w: 16, d: 14 } })}>Add a terrace</button>}{f.tree && <button type="button" className="tog" onClick={() => floor(i, { tree: undefined })}>Remove the tree</button>}</div>
        </div>); })}
      {rows.length < 6 && <TideButton small onClick={() => put([...rows, { name: NAMES[rows.length], rooms: [{ name: rows.length ? 'Bedroom' : 'Living room', ...NEXT, w: 6, open: false }] }])}>{rows.length ? 'Add a floor' : 'Start a floor plan'}</TideButton>}
      {rows.length > 0 && (drawn ? <div className="flr__see"><FloorPlan key={drawn.length} villa={{ name, plan: drawn }} /></div> : <p className="adm-empty">The drawing appears once every room has a name and four measurements of its own.</p>)}
    </section>
  );
}
