// One day at SeaSky as a number: 0 is dawn, 1 midday, 2 late afternoon, 3 sunset, 4 dusk, 5 night. Anything between works too.
export const TIMES = [
  { key: 'dawn', name: 'Dawn', clock: 390 }, { key: 'day', name: 'Midday', clock: 750 }, { key: 'golden', name: 'Late afternoon', clock: 1050 },
  { key: 'sunset', name: 'Sunset', clock: 1115 }, { key: 'dusk', name: 'Dusk', clock: 1140 }, { key: 'night', name: 'Night', clock: 1290 }, // clock: minutes after midnight
];
export const T = Object.fromEntries(TIMES.map((t, i) => [t.key, i]));
export const LAST = TIMES.length - 1;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => t * t * (3 - 2 * t);
// reads a value off a list of [position, value] points
export function along(points, p) { let i = 0; while (i < points.length - 2 && p > points[i + 1][0]) i++; const [a, x] = points[i], [b, y] = points[i + 1]; return x + (y - x) * clamp((p - a) / (b - a)); }

export function clockText(time) {
  const all = Math.round(along(TIMES.map((t, i) => [i, t.clock]), time) / 5) * 5, h = Math.floor(all / 60), m = all % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
export const nameAt = (time) => TIMES[Math.round(clamp(time, 0, LAST))].name;
