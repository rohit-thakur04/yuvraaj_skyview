import 'server-only';
import { cache } from 'react';
import { photo } from './photos';
import { PLOT, villas as samples } from './villas';

// Villas come from the backend and are kept for an hour. Saving in the admin refreshes them at once (app/admin/refresh).
// Without API_URL the built-in samples are used, so the design can be worked on alone.
export const API = process.env.API_URL?.replace(/\/$/, '');
const full = (src) => (src?.startsWith('/media/') ? API + src : src);
const HALF = [[0.5, 0.5], [0.5, 0.5]];
const picture = (p) => ({ focus: HALF, tone: ['dark', 'dark'], ...p, src: full(p.src), share: full(p.share), wet: p.wet ?? null, water: !!p.wet });
const ready = (v) => { const photos = v.photos.map(picture), day = photos.find((p) => p.role === 'day') ?? photos[0]; return { ...v, photos, day, evening: photos.find((p) => p.role === 'evening') ?? day }; };
const sample = (v) => ({ ...v, plot: PLOT, photos: v.photos.map(([f, caption]) => ({ ...photo(`villas/${v.slug}/${f}`), id: f, role: ['day', 'evening'].includes(f) ? f : '', caption, share: `/villas/${v.slug}/share.jpg` })) });

export const getVillas = cache(async () => {
  if (!API) return samples.map(sample).map(ready);
  let why; // a sleeping Render service needs about a minute to wake up
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(`${API}/api/villas`, { next: { tags: ['villas'], revalidate: 3600 }, signal: AbortSignal.timeout(75000) }); if (r.ok) return (await r.json()).filter((v) => v.photos.length).map(ready); why = `it answered ${r.status}`; } catch (e) { why = e.message; }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error(`The villas could not be loaded from ${API}: ${why}`);
});
// What cards, maps and menus need. The long texts and plans stay on the villa's own page.
export const brief = ({ id, plan, about, features, photos, ...v }) => v;
