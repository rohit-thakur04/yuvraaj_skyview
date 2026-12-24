'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { feet, fitName, frame, readFloor } from '@/lib/plan';
import { Seg } from '../Controls';
import Surface from '../Surface';

const K = 20, n = (v) => +(v * K).toFixed(1); // twenty drawing units to a metre
const line = (s) => (s.flat ? { x1: n(s.a), x2: n(s.b), y1: n(s.at), y2: n(s.at) } : { y1: n(s.a), y2: n(s.b), x1: n(s.at), x2: n(s.at) });
const arc = (d) => { const w = d.b - d.a, r = n(w), sweep = (d.into > 0) === d.flat ? 1 : 0; return d.flat ? `M${n(d.a)} ${n(d.at)}V${n(d.at + d.into * w)}A${r} ${r} 0 0 ${1 - sweep} ${n(d.b)} ${n(d.at)}` : `M${n(d.at)} ${n(d.a)}H${n(d.at + d.into * w)}A${r} ${r} 0 0 ${d.into > 0 ? 1 : 0} ${n(d.at)} ${n(d.b)}`; };
const size = (w, d) => `${feet(w)} × ${feet(d)} ft`;

// The plan, drawn from the room sizes. Pointing at a room, here or in the list, fills it like a pool.
export default function FloorPlan({ villa: v, sample }) {
  const id = useId(), root = useRef(null), [at, setAt] = useState(0), [on, setOn] = useState(null), [seen, setSeen] = useState(false);
  const floors = useMemo(() => v.plan.map(readFloor), [v]), box = useMemo(() => frame(v.plan), [v]), f = floors[at], ground = v.plan[0], pad = 0.7;
  const x = box.x1 - pad, y = box.z1 - pad, w = box.x2 - box.x1 + pad * 2, h = box.z2 - box.z1 + pad * 2 + 1.9;
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '-20%' }); io.observe(root.current); return () => io.disconnect(); }, []);
  const change = (i) => { setAt(i); setOn(null); }, point = (r) => ({ onPointerEnter: () => setOn(r), onPointerLeave: () => setOn(null) });
  const pool = ground.pool ?? (ground.roundPool && [ground.roundPool[0] - ground.roundPool[2], ground.roundPool[1] - ground.roundPool[2], ground.roundPool[0] + ground.roundPool[2], ground.roundPool[1] + ground.roundPool[2]]);
  const water = pool && { x: n(pool[0]), y: n(pool[1]), width: n(pool[2] - pool[0]), height: n(pool[3] - pool[1]), rx: ground.roundPool ? n(ground.roundPool[2]) : 3 };

  return (
    <section ref={root} className="plan on-light" data-tone="light" data-seen={seen || undefined} aria-labelledby={`${id}t`}>
      <div className="plan__in wrap">
        <div className="plan__draw">
          <svg viewBox={`${n(x)} ${n(y)} ${n(w)} ${n(h)}`} role="img" aria-label={`${f.name} of ${v.name}, with the sea at the bottom of the drawing. The rooms and their sizes are in the list.`}>
            <defs>
              <pattern id={`${id}w`} width="28" height="9" patternUnits="userSpaceOnUse"><path d="M-7 4.5C-3.5 .5-3.5.5 0 4.5S3.5 8.5 7 4.5 10.5.5 14 4.5 17.5 8.5 21 4.5 24.5.5 28 4.5 31.5 8.5 35 4.5" className="plan__ripple" /></pattern>
              <pattern id={`${id}d`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H8" className="plan__board" /></pattern>
            </defs>
            <g className="plan__site" data-below={at > 0 || undefined}>
              {ground.terrace && <><rect x={n(ground.terrace[0])} y={n(ground.terrace[1])} width={n(ground.terrace[2] - ground.terrace[0])} height={n(ground.terrace[3] - ground.terrace[1])} className="plan__terrace" /><rect x={n(ground.terrace[0])} y={n(ground.terrace[1])} width={n(ground.terrace[2] - ground.terrace[0])} height={n(ground.terrace[3] - ground.terrace[1])} fill={`url(#${id}d)`} /></>}
              {water && <g data-on={on === 'pool' || undefined} className="plan__pool" {...point('pool')}><rect {...water} className="plan__water" /><rect {...water} fill={`url(#${id}w)`} className="plan__waves" /><text x={water.x + water.width / 2} y={water.y + water.height / 2 + 4} className="plan__name plan__name--pool">Pool</text></g>}
              {at > 0 && ground.rooms.map(([name, a, b, c, d], i) => <rect key={`${name}${i}`} x={n(a)} y={n(b)} width={n(c - a)} height={n(d - b)} className="plan__under" />)}
            </g>
            <g key={at} className="plan__floor">
              {f.rooms.toSorted((a, b) => b.open - a.open).map((r) => {
                const lines = fitName(r.name, r.w), roomy = r.d > lines.length * 0.62 + 1.1 && r.w > 1.9, top = n((r.z1 + r.z2) / 2) - (lines.length - 1) * 5.8 - (roomy ? 4 : 0) + 3.4;
                return (
                  <g key={r.id} className={`plan__room ${r.open ? 'is-open' : ''}`} data-on={on === r.id || undefined} style={{ '--i': r.id }} {...point(r.id)}>
                    <rect x={n(r.x1)} y={n(r.z1)} width={n(r.w)} height={n(r.d)} className="plan__base" />
                    <rect x={n(r.x1)} y={n(r.z1)} width={n(r.w)} height={n(r.d)} className="plan__fill" />
                    <rect x={n(r.x1)} y={n(r.z1)} width={n(r.w)} height={n(r.d)} className="plan__wall" pathLength="1" />
                    <text className="plan__name" x={n((r.x1 + r.x2) / 2)} y={top}>{lines.map((l, i) => <tspan key={l} x={n((r.x1 + r.x2) / 2)} dy={i ? 11.6 : 0}>{l}</tspan>)}{roomy && <tspan className="plan__size" x={n((r.x1 + r.x2) / 2)} dy="11">{feet(r.w)} × {feet(r.d)}</tspan>}</text>
                    <text className="plan__no" x={n((r.x1 + r.x2) / 2)} y={n((r.z1 + r.z2) / 2) + 8}>{r.no}</text>
                  </g>
                );
              })}
              <g className="plan__open">{f.gaps.map((g, i) => <line key={i} {...line(g)} className="plan__gap" />)}
                {f.glass.map((g, i) => <g key={i}><line {...line(g)} className="plan__gap" /><line {...line(g)} className="plan__glass" data-wide={g.wide} /></g>)}
                {f.doors.map((d, i) => <g key={i}><line {...line(d)} className="plan__gap" /><path d={arc(d)} className="plan__door" /></g>)}</g>
            </g>
            {at === 0 && ground.tree && <g className="plan__tree" transform={`translate(${n(ground.tree[0])} ${n(ground.tree[1])})`}><circle r="30" /><circle r="21" /><circle r="11" /><circle r="2.5" className="plan__trunk" /></g>}
            <g className="plan__sea"><rect x={n(x)} y={n(box.z2 + 1)} width={n(w)} height="18" fill={`url(#${id}w)`} /><text x={n((box.x1 + box.x2) / 2)} y={n(box.z2 + 1) + 34} className="plan__name">Towards the sea</text></g>
            <g className="plan__scale" transform={`translate(${n(box.x1)} ${n(box.z2 + 1) + 34})`}><path d="M0-3.5V0H100V-3.5M50 0V-3.5" /><text x="106" y="1">5 m</text></g>
          </svg>
        </div>
        <div className="plan__side">
          <Surface className="t-2" id={`${id}t`}>Walk through the rooms</Surface>
          {floors.length > 1 ? <Seg label="Floor" tabs={`${id}p`} options={floors.map((x, i) => [i, x.name.replace(' floor', '')])} value={at} onChange={change} /> : <p className="t-lead">Everything is on one floor.</p>}
          <div id={`${id}p`} {...(floors.length > 1 ? { role: 'tabpanel', 'aria-labelledby': `${id}p-tab-${at}` } : null)}>
            <ol className="plan__list" key={at}>
              {f.rooms.map((r) => <li key={r.id}><button type="button" className="plan__row" data-on={on === r.id || undefined} aria-pressed={on === r.id} {...point(r.id)} onFocus={() => setOn(r.id)} onBlur={() => setOn(null)} onClick={() => setOn(r.id)}><span className="plan__key num">{r.no}</span><span>{r.name}</span><span className="num">{size(r.w, r.d)}</span></button></li>)}
              {at === 0 && pool && <li><button type="button" className="plan__row" data-on={on === 'pool' || undefined} aria-pressed={on === 'pool'} {...point('pool')} onFocus={() => setOn('pool')} onBlur={() => setOn(null)} onClick={() => setOn('pool')}><span className="plan__key" /><span>Pool</span><span className="num">{ground.roundPool ? `${feet(ground.roundPool[2] * 2)} ft across` : size(pool[2] - pool[0], pool[3] - pool[1])}</span></button></li>}
            </ol>
          </div>
          {sample && <p className="t-small">A sample layout, drawn to scale from the figures in the list.</p>}
        </div>
      </div>
    </section>
  );
}
