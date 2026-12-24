import all from './photos.json';

// Every picture on the site, by its path in /public. The list holds sizes, an average colour to show while it
// loads, and for pictures with water: how to crop them and where the water ends.
export const photo = (key) => { const p = all[key]; if (!p) throw new Error(`No picture called ${key}`); return { ...p, src: `/${key}.webp`, wet: p.water ? `/${key}-water.webp` : null }; };
export const hasPhoto = (key) => key in all;
export const TALL = '(max-aspect-ratio: 4/5)'; // screens that get the tall crop
const at = ([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
export const crop = (p) => (p.focus ? { '--wide': at(p.focus[0]), '--tall': at(p.focus[1]), backgroundColor: p.tint } : { backgroundColor: p.tint });
