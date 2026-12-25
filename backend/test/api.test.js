// Runs the whole API against a throw-away database: npm test
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { after, before, test } from 'node:test';
import sharp from 'sharp';
import { createApp } from '../src/app.js';
import { connect, nameIn } from '../src/db.js';
import { store } from '../src/pictures.js';
import { seed } from '../src/seed.js';

let db, server, base, dir, cookie = '';
const call = async (method, path, body, h = {}) => {
  const raw = Buffer.isBuffer(body), r = await fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': raw ? 'image/jpeg' : 'application/json' } : {}), 'x-seasky': 'admin', cookie, ...h }, body: raw ? body : body && JSON.stringify(body) });
  const type = r.headers.get('content-type') ?? ''; return { status: r.status, set: r.headers.get('set-cookie'), body: type.includes('json') ? await r.json() : await r.arrayBuffer() };
};
const signIn = async (password) => { const r = await call('POST', '/api/admin/login', { email: 'Boss@Example.com', password }); if (r.set) cookie = r.set.split(';')[0]; return r; };
const letter = { name: 'Asha', phone: '+91 98765 43210', email: '', note: 'Sea view please', people: '4', when: 'in January 2027', villas: ['kinara'] };

before(async () => {
  Object.assign(process.env, { ADMIN_EMAIL: 'boss@example.com', ADMIN_PASSWORD: 'first-password' });
  dir = await mkdtemp(`${tmpdir()}/seasky-`); db = await connect({ uri: '', dir }); await seed(db); await seed(db);
  server = createApp(db, store({ dir, url: '' })).listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); server.closeAllConnections(); await db.close(); await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); });

test('the database name is read from every kind of MongoDB address', () => {
  const three = 'mongodb://user:pw@a.example.net:27017,b.example.net:27017,c.example.net:27017/';
  assert.equal(nameIn(`${three}?ssl=true&replicaSet=x&authSource=admin`), 'seasky'); assert.equal(nameIn(`${three}villas?ssl=true`), 'villas');
  assert.equal(nameIn('mongodb+srv://user:pw@cluster.example.net/seasky'), 'seasky'); assert.equal(nameIn('mongodb+srv://user:pw@cluster.example.net/?appName=x'), 'seasky'); assert.equal(nameIn('mongodb://127.0.0.1:27017'), 'seasky');
});
test('visitors see nine villas and nothing of the admin', async () => {
  const v = (await call('GET', '/api/villas')).body; assert.equal(v.length, 9); assert.equal(v[0].slug, 'kinara'); assert.equal(v[0].photos[0].role, 'day'); assert.ok(!('published' in v[0]));
  for (const p of ['/api/admin/me', '/api/admin/enquiries', '/api/admin/villas']) assert.equal((await call('GET', p)).status, 401);
  assert.equal((await call('DELETE', `/api/admin/villas/${v[0].id}`)).status, 401);
});
test('letters are checked, and bots are ignored', async () => {
  assert.equal((await call('POST', '/api/enquiries', letter)).status, 201);
  assert.match((await call('POST', '/api/enquiries', { ...letter, phone: '12' })).body.error, /10 digits/);
  assert.equal((await call('POST', '/api/enquiries', { ...letter, name: { $gt: '' }, phone: { $gt: '' } })).status, 400);
  await call('POST', '/api/enquiries', { ...letter, leaf: 'spam.example' }); assert.equal(await db.enquiries.countDocuments(), 1);
});
test('signing in', async () => {
  assert.equal((await signIn('wrong-password')).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { email: { $ne: '' }, password: 'x' })).status, 401);
  const r = await signIn('first-password'); assert.equal(r.status, 200); assert.match(r.set, /HttpOnly; SameSite=Lax/);
  assert.equal((await call('GET', '/api/admin/me')).body.stages[1].label, 'Contacted');
  assert.equal((await call('POST', '/api/admin/villas', {}, { 'x-seasky': '' })).status, 403);
});
test('an enquiry moves through the stages and keeps its history', async () => {
  const [e] = (await call('GET', '/api/admin/enquiries')).body, at = `/api/admin/enquiries/${e.id}`; assert.equal(e.stage, 'new');
  await call('PATCH', at, { stage: 'contacted', follow_up: '2027-01-05' }); await call('POST', `${at}/notes`, { note: 'Will call back' });
  const now = (await call('GET', at)).body; assert.equal(now.stage, 'contacted'); assert.equal(now.follow_up, '2027-01-05'); assert.deepEqual(now.events.map((x) => x.kind), ['created', 'stage', 'follow', 'note']); assert.equal(now.events[1].body, 'New enquiry to Contacted');
  assert.equal((await call('PATCH', at, { stage: 'nonsense' })).status, 400); assert.equal((await call('PATCH', at, { follow_up: '2027-13-45' })).status, 400);
  const mine = await call('POST', '/api/admin/enquiries', { name: 'Ravi', email: 'r@example.com', source: 'Agent' }); assert.equal(mine.status, 201);
  await call('DELETE', `/api/admin/enquiries/${mine.body.id}`); assert.equal((await call('GET', `/api/admin/enquiries/${mine.body.id}`)).status, 404);
});
test('a villa from draft to website and back', async () => {
  const made = await call('POST', '/api/admin/villas', { name: 'Test House', collection: 'sky', beds: 3, baths: 2, built: 2000, plot: 10000, price: 4.5, status: 'Available', published: true }); assert.equal(made.status, 201); assert.equal(made.body.published, false);
  const at = `/api/admin/villas/${made.body.id}`; assert.match((await call('PATCH', at, { published: true })).body.error, /daytime photo/);
  const jpg = (color) => sharp({ create: { width: 1600, height: 1000, channels: 3, background: color } }).jpeg().toBuffer();
  await call('POST', `${at}/photos`, await jpg('#f0f0f0')); const v = (await call('POST', `${at}/photos`, await jpg('#102030'))).body;
  assert.deepEqual(v.photos.map((p) => [p.role, p.tone[0], p.w]), [['day', 'light', 1600], ['evening', 'dark', 1600]]);
  assert.equal((await call('GET', v.photos[0].src)).status, 200); assert.equal((await call('GET', v.photos[0].share)).status, 200);
  assert.equal((await call('POST', `${at}/photos`, Buffer.from('not a photo'))).status, 400);
  assert.equal((await call('PATCH', at, { published: true, line: 'A line.', about: 'About it.' })).status, 200); assert.equal((await call('GET', '/api/villas')).body.length, 10);
  assert.equal((await call('DELETE', `${at}/photos/${v.photos[0].id}`)).status, 400);
  const swapped = (await call('PATCH', `${at}/photos/${v.photos[1].id}`, { role: 'day', caption: 'New day' })).body; assert.deepEqual(swapped.photos.map((p) => p.role), ['', 'day']);
  assert.equal((await call('POST', `${at}/photos/order`, { ids: [v.photos[1].id, v.photos[0].id] })).body.photos[0].caption, 'New day');
  assert.equal((await call('DELETE', `${at}/photos/${v.photos[0].id}`)).body.photos.length, 1); assert.equal((await call('GET', v.photos[0].src)).status, 404);
  assert.match((await call('PATCH', at, { slug: 'kinara' })).body.error, /page address/);
  assert.equal((await call('PATCH', at, { plan: [{ name: 'Ground floor', rooms: [['Hall', 0, 0, 0.1, 4]] }] })).status, 400);
  await call('DELETE', at); assert.equal((await call('GET', '/api/villas')).body.length, 9);
});
test('enquiries follow a villa whose address changes', async () => {
  const k = (await call('GET', '/api/admin/villas')).body[0]; assert.equal((await call('PATCH', `/api/admin/villas/${k.id}`, { slug: 'kinara-house' })).status, 200);
  assert.deepEqual((await call('GET', '/api/admin/enquiries')).body[0].villas, ['kinara-house']);
});
test('a new password signs out other devices; signing out ends the session', async () => {
  const old = cookie; assert.equal((await call('POST', '/api/admin/password', { current: 'nope', next: 'second-password' })).status, 400);
  const r = await call('POST', '/api/admin/password', { current: 'first-password', next: 'second-password' }); assert.equal(r.status, 200); assert.equal((await call('GET', '/api/admin/me', null, { cookie: old })).status, 401);
  cookie = r.set.split(';')[0]; assert.equal((await call('GET', '/api/admin/me')).status, 200); await call('POST', '/api/admin/logout'); assert.equal((await call('GET', '/api/admin/me')).status, 401);
});
test('guessing passwords is stopped', async () => { let last; for (let i = 0; i < 9; i++) last = await signIn('wrong-password'); assert.equal(last.status, 429); });
