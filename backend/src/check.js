// Everything that comes in is read here. A wrong value throws Bad, which becomes a 400 with a message for the person typing.
import { collections, sources, stages, statuses } from './stages.js';

export class Bad extends Error {}
const text = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);
const num = (v, label, min, max, whole) => { const n = v === '' || v == null ? NaN : Number(v); if (!Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) throw new Bad(`${label} should be a ${whole ? 'whole ' : ''}number from ${min} to ${max.toLocaleString('en-IN')}.`); return n; };
const oneOf = (v, list, label) => { if (!list.includes(v)) throw new Bad(`Choose a ${label} from the list.`); return v; };
const box = (r, label) => { if (!Array.isArray(r) || r.length !== 4) throw new Bad(`${label} needs four measurements.`); const [a, b, c, d] = r.map((n) => num(n, `Every measurement of ${label}`, -100, 100)); if (c - a < 0.5 || d - b < 0.5) throw new Bad(`${label} needs a width and depth of at least 0.5 m.`); return [a, b, c, d]; };

function plan(v) {
  if (!Array.isArray(v) || v.length > 6) throw new Bad('A plan can have up to six floors.');
  return v.map((f) => {
    const name = text(f?.name, 40) || 'Ground floor'; if (!Array.isArray(f?.rooms) || !f.rooms.length || f.rooms.length > 40) throw new Bad(`${name} needs between 1 and 40 rooms.`);
    const out = { name, rooms: f.rooms.map((r) => { const n = text(r?.[0], 40); if (!n) throw new Bad(`Every room on ${name.toLowerCase()} needs a name.`); return [n, ...box(r.slice(1, 5), n), ...(r[5] === 'open' ? ['open'] : [])]; }) };
    if (f.terrace) out.terrace = box(f.terrace, 'The terrace'); if (f.pool) out.pool = box(f.pool, 'The pool');
    if (Array.isArray(f.roundPool)) out.roundPool = [0, 1, 2].map((i) => num(f.roundPool[i], 'The round pool', i === 2 ? 0.5 : -100, 100));
    if (Array.isArray(f.tree)) out.tree = [0, 1].map((i) => num(f.tree[i], 'The tree', -100, 100));
    return out;
  });
}
export const slugOf = (v) => text(v, 60).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function villa(b = {}) {
  const name = text(b.name, 60); if (!name) throw new Bad('Give the villa a name.');
  const slug = slugOf(b.slug || name); if (!slug) throw new Bad('The page address needs at least one letter or number from a to z.');
  return {
    slug, name, marathi: text(b.marathi, 60), meaning: text(b.meaning, 80), collection: oneOf(b.collection, collections, 'part of the site'),
    beds: num(b.beds, 'Bedrooms', 1, 20, true), baths: num(b.baths, 'Bathrooms', 0, 20, true), built: num(b.built, 'Built-up area', 0, 100000, true), plot: num(b.plot, 'Plot', 0, 1000000, true),
    price: num(b.price, 'Price in crore', 0, 1000), status: oneOf(b.status, statuses, 'status'),
    at: Array.isArray(b.at) && b.at.length === 2 ? b.at.map((n) => num(n, 'The place on the map', 0, 100)) : [50, 60],
    line: text(b.line, 200), about: text(b.about, 3000), features: (Array.isArray(b.features) ? b.features : []).map((f) => text(f, 120)).filter(Boolean).slice(0, 12),
    plan: plan(b.plan ?? []), published: b.published === true,
  };
}
export function ready(v, photos) { // what a villa needs before visitors can see it
  const missing = [!photos.some((p) => p.role === 'day') && 'a daytime photo', !(v.price > 0) && 'a price', !(v.built > 0) && 'a built-up area', !v.line && 'the one-line description', !v.about && 'the full description'].filter(Boolean);
  if (missing.length) throw new Bad(`To show this villa on the website, first add ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`);
}

const date = (v) => { if (!v) return null; const s = String(v); if (!/^\d{4}-\d\d-\d\d$/.test(s) || Number.isNaN(Date.parse(s))) throw new Bad('That follow-up date is not a real date.'); return s; };
const slugs = (v) => (Array.isArray(v) ? [...new Set(v.map((s) => slugOf(s)).filter(Boolean))].slice(0, 30) : []);
export function person(b = {}, { loose } = {}) { // `loose`: typed in by the admin, where an email alone is enough
  const o = { name: text(b.name, 100), phone: text(b.phone, 30), email: text(b.email, 150), note: text(b.note, 3000), people: text(b.people, 20), when: text(b.when, 60), villas: slugs(b.villas) }, digits = o.phone.replace(/\D/g, '').length;
  if (!o.name) throw new Bad('Add a name.');
  if (o.email && !/^\S+@\S+\.\S+$/.test(o.email)) throw new Bad('That email address looks incomplete.');
  if ((digits || !loose || !o.email) && (digits < 10 || digits > 15)) throw new Bad(loose ? 'Add an email address, or a phone number with at least 10 digits.' : 'Add a phone number with at least 10 digits.');
  return o;
}
export const stage = (v) => oneOf(v, stages.map((s) => s.key), 'stage');
export const source = (v) => oneOf(v ?? 'Phone', sources, 'source');
export const followUp = date;
export const note = (v) => { const t = text(v, 3000); if (!t) throw new Bad('Write a note first.'); return t; };
export const caption = (v) => text(v, 140);
export const role = (v) => { if (!['', 'day', 'evening'].includes(v)) throw new Bad('Choose where the photo is used.'); return v; };
export const ids = (v) => { if (!Array.isArray(v) || !v.every((x) => typeof x === 'string' && x.length < 40) || v.length > 200) throw new Bad('That order could not be read.'); return v; };
