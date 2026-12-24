'use client';
// How the admin talks to the backend, plus a few words for dates
const ASLEEP = 'The server did not answer. It may be waking up, so try again in a minute.';
export async function api(path, { method = 'GET', body } = {}) {
  const file = body instanceof Blob; let r, data;
  try {
    r = await fetch(`/api/admin${path}`, { method, headers: { 'x-seasky': 'admin', ...(body ? { 'Content-Type': file ? body.type : 'application/json' } : {}) }, body: file ? body : body && JSON.stringify(body), signal: AbortSignal.timeout(100000) });
    data = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
  } catch { throw new Error(ASLEEP); }
  if (r.ok && data) return data;
  if (r.status === 401 && path !== '/login') window.dispatchEvent(new Event('seasky-signed-out'));
  throw Object.assign(new Error(data?.error ?? ASLEEP), { status: r.status, missing: r.status === 404 && !data });
}
export const updateSite = () => fetch('/admin/refresh', { method: 'POST', headers: { 'x-seasky': 'admin' } }).then((r) => r.ok, () => false);

// Photos are made smaller here first, so uploads are quick and never too large for the website's host
export async function shrink(file) {
  let pic; try { pic = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error(`${file.name} could not be opened. Use a JPG, PNG or WebP photo.`); }
  const k = Math.min(1, 2400 / Math.max(pic.width, pic.height)), c = document.createElement('canvas'); c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k);
  c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height); pic.close(); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
}

const DAY = 864e5, midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), days = (d) => Math.round((midnight(d) - midnight(new Date())) / DAY);
const local = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const short = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });
export const ago = (iso) => { const d = new Date(iso), n = -days(d); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? `${n} days ago` : short(d); };
export const stamp = (iso) => { const d = new Date(iso); return `${short(d)}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`; };
export const due = (s) => (s ? days(local(s)) : null);
export const dueWords = (s) => { const n = due(s); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : short(local(s)); };
export const inDays = (n) => { const d = new Date(Date.now() + n * DAY); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };

// A phone number as WhatsApp wants it: ten digits are taken to be Indian
export const waNumber = (p) => { const d = p.replace(/\D/g, '').replace(/^0+/, ''); return d.length === 10 ? `91${d}` : d; };

export function saveCsv(rows, name) {
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replaceAll('"', '""')}"`; }; // the quote stops spreadsheets from running a cell as a formula
  const url = URL.createObjectURL(new Blob([`\ufeff${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' })), a = document.createElement('a');
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
