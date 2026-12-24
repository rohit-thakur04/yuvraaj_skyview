// Reads the room rectangles of one floor (see lib/villas.js) and works out what an architect would draw:
// which walls are shared, where windows and wide openings go, and one way into every room.
const EPS = 0.06, FT = 3.2808;
export const feet = (m) => Math.round(m * FT);
const kind = (name, open) => (open ? 'open' : /bath|powder/i.test(name) ? 'bath' : /dressing/i.test(name) ? 'dressing' : /bedroom/i.test(name) ? 'bed' : /living|dining|hall|stair|lounge/i.test(name) ? 'common' : 'room');

const sidesOf = (r) => [
  { flat: true, at: r.z1, a: r.x1, b: r.x2, out: -1 }, { flat: true, at: r.z2, a: r.x1, b: r.x2, out: 1 },
  { flat: false, at: r.x1, a: r.z1, b: r.z2, out: -1 }, { flat: false, at: r.x2, a: r.z1, b: r.z2, out: 1 },
];
// the stretch two rooms share, if any
function shared(p, q) {
  let best = null;
  for (const s of p.sides) for (const t of q.sides) {
    if (s.flat !== t.flat || s.out === t.out || Math.abs(s.at - t.at) > EPS) continue;
    const a = Math.max(s.a, t.a), b = Math.min(s.b, t.b); if (b - a > 0.8 && (!best || b - a > best.b - best.a)) best = { flat: s.flat, at: s.at, a, b, out: s.out };
  }
  return best;
}
const cost = (from, to) => { // how natural it is to walk from one kind of room into another
  if (from === 'bath') return 99;
  if (to === 'bath') return { bed: 1, dressing: 1, common: 4, room: 7, open: 9 }[from];
  if (to === 'dressing') return from === 'bed' ? 0 : 30;
  if (from === 'bed' || from === 'dressing') return 40;
  return { common: 2, open: 5, room: 12 }[from];
};
const cut = (spans, a, b) => spans.flatMap(([x, y]) => (b <= x + EPS || a >= y - EPS ? [[x, y]] : [[x, a], [b, y]].filter(([m, n]) => n - m > 0.05)));

const door = (s, small) => { const w = small ? 0.75 : 0.9, a = s.b - s.a > w + 0.6 ? s.a + 0.25 : (s.a + s.b - w) / 2; return { flat: s.flat, at: s.at, a, b: a + w, into: s.out }; };

export function readFloor(floor) {
  const rooms = floor.rooms.map(([name, x1, z1, x2, z2, open], i) => { const r = { id: i, no: i + 1, name, x1, z1, x2, z2, w: x2 - x1, d: z2 - z1, open: open === 'open', kind: kind(name, open === 'open') }; r.sides = sidesOf(r); return r; });
  const closed = rooms.filter((r) => !r.open), glass = [], doors = [], gaps = [];

  // glass: a window in every free stretch of outside wall, and a wide sliding door where a room meets a verandah
  for (const r of closed) for (const s of r.sides) {
    let free = [[s.a, s.b]];
    for (const o of rooms) {
      if (o === r) continue;
      for (const t of o.sides) {
        if (t.flat !== s.flat || t.out === s.out || Math.abs(t.at - s.at) > EPS) continue;
        const a = Math.max(s.a, t.a), b = Math.min(s.b, t.b); if (b - a < 0.05) continue;
        free = cut(free, a, b);
        if (o.open && b - a > 1.4 && r.kind !== 'bath') { const l = Math.min((b - a) * 0.72, 4.6), m = (a + b) / 2; glass.push({ flat: s.flat, at: s.at, a: m - l / 2, b: m + l / 2, wide: true }); }
      }
    }
    for (const [a, b] of free) { if (b - a < 1.3) continue; const l = r.kind === 'bath' ? Math.min((b - a) * 0.4, 1.1) : Math.min((b - a) * (s.out > 0 && s.flat ? 0.68 : 0.46), 3.6), m = (a + b) / 2; glass.push({ flat: s.flat, at: s.at, a: m - l / 2, b: m + l / 2 }); }
  }

  // doors: grow outwards from the living room, always taking the most natural next step
  const left = new Set(rooms), inside = [], entered = new Set(), order = ['common', 'open', 'room', 'bed', 'dressing', 'bath'];
  while (left.size) {
    let pick = null;
    for (const p of inside) for (const q of left) { const s = shared(p, q); if (!s) continue; const c = cost(p.kind, q.kind); if (!pick || c < pick.c) pick = { c, p, q, s }; }
    if (!pick || (pick.c >= 40 && [...left].some((r) => r.kind !== 'bath' && r.kind !== 'dressing'))) { // a wing of its own, reached from outside
      const next = [...left].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.w * b.d - a.w * a.d)[0]; left.delete(next); inside.push(next); continue;
    }
    const { p, q, s } = pick, long = s.b - s.a; left.delete(q); inside.push(q); entered.add(q);
    if (p.open || q.open) continue; // the sliding doors above already join them
    if (p.kind === 'common' && q.kind === 'common' && !/stair/i.test(p.name + q.name)) { const l = Math.min(long * 0.62, 3.6), m = (s.a + s.b) / 2; gaps.push({ flat: s.flat, at: s.at, a: m - l / 2, b: m + l / 2 }); continue; }
    doors.push(door(s, q.kind === 'bath'));
  }
  // a bedroom in a wing of its own still gets a door to the bath beside it
  for (const r of closed) { if (r.kind !== 'bed' || entered.has(r)) continue; const own = closed.filter((o) => o.kind === 'bath').map((o) => [o, shared(r, o)]).find(([, s]) => s); if (own && !doors.some((d) => d.flat === own[1].flat && Math.abs(d.at - own[1].at) < EPS && d.a >= own[1].a && d.b <= own[1].b)) doors.push(door(own[1], true)); }
  return { ...floor, rooms, glass, doors, gaps };
}

// The outline every floor of a house fits in, so that changing floors does not move the drawing
export function frame(plan) {
  const all = plan.flatMap((f) => [...f.rooms.map(([, ...r]) => r), ...(f.terrace ? [f.terrace] : []), ...(f.pool ? [f.pool] : []), ...(f.roundPool ? [[f.roundPool[0] - f.roundPool[2], f.roundPool[1] - f.roundPool[2], f.roundPool[0] + f.roundPool[2], f.roundPool[1] + f.roundPool[2]]] : [])]);
  return { x1: Math.min(...all.map((r) => r[0])), z1: Math.min(...all.map((r) => r[1])), x2: Math.max(...all.map((r) => r[2])), z2: Math.max(...all.map((r) => r[3])) };
}

// Breaks a room name into lines that fit its width
export function fitName(name, wide) {
  const words = name.split(' '), lines = []; for (const w of words) { const last = lines[lines.length - 1]; if (last && (last.length + 1 + w.length) * 0.29 < wide - 0.4) lines[lines.length - 1] = `${last} ${w}`; else lines.push(w); }
  return lines;
}
