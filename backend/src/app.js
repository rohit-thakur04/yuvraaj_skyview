import express from 'express';
import { randomUUID } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { auth, from, limiter, ownPage } from './auth.js';
import * as check from './check.js';
import { prepare } from './pictures.js';
import { sources, stages, statuses } from './stages.js';

const label = (k) => stages.find((s) => s.key === k)?.label ?? k;
const out = (d) => { if (!d) return null; const { _id, ...rest } = d; return { id: String(_id), ...rest }; };
const forSite = (v) => { const { position, updated_at, published, ...rest } = out(v); return { ...rest, photos: v.photos.map(({ cloud, ...p }) => p) }; };
const inOrder = (list, ids) => { const at = (x) => { const i = ids.indexOf(x.id); return i < 0 ? ids.length : i; }; return list.toSorted((a, b) => at(a) - at(b)); };

export function createApp(db, files) {
  const app = express(), a = auth(db), json = express.json({ limit: '300kb' }), gone = (res, what) => res.status(404).json({ error: `This ${what} no longer exists.` });
  app.disable('x-powered-by');
  app.use((req, res, go) => { res.setHeader('X-Content-Type-Options', 'nosniff'); if (req.path.startsWith('/api')) res.setHeader('Cache-Control', 'no-store'); go(); });

  // ---- the website -------------------------------------------------------
  app.get('/health', async (req, res) => { await db.ping(); res.json({ ok: true }); });
  app.get('/api/villas', async (req, res) => res.json((await db.villas.find({ published: true }).sort({ position: 1, _id: 1 }).toArray()).map(forSite)));
  if (files.media) app.use('/media', express.static(files.media, { immutable: true, maxAge: '1y' })); // local work only; online, photos come from Cloudinary
  const near = limiter(6, 10), total = limiter(300, 60);
  app.post('/api/enquiries', json, async (req, res) => {
    if (req.body?.leaf) return res.status(201).json({ ok: true }); // a field people cannot see; only bots fill it in
    const p = check.person(req.body), now = new Date();
    if (!near.hit(from(req)) || !total.hit('all')) return res.status(429).json({ error: 'Too many letters in a short time. Please use WhatsApp or call us.' });
    await db.enquiries.insertOne({ ...p, stage: 'new', source: 'Website', follow_up: null, created_at: now, updated_at: now, events: [{ id: randomUUID(), kind: 'created', body: 'Website', by: '', at: now }] });
    res.status(201).json({ ok: true });
  });

  // ---- the admin ---------------------------------------------------------
  const admin = express.Router(); app.use('/api/admin', admin);
  admin.use(ownPage); admin.post('/login', json, a.login); admin.post('/logout', a.logout); admin.use(a.guard);
  admin.param('id', (req, res, go, id) => { if (!/^[0-9a-f]{24}$/.test(id)) return res.status(404).json({ error: 'Not found.' }); req.key = { _id: new ObjectId(id) }; go(); });
  const isNew = { returnDocument: 'after' };

  admin.post('/villas/:id/photos', express.raw({ type: 'image/*', limit: '25mb' }), async (req, res) => {
    const v = await db.villas.findOne(req.key); if (!v) return gone(res, 'villa');
    if (!Buffer.isBuffer(req.body) || !req.body.length) throw new check.Bad('Choose a photo to upload.');
    if (v.photos.length >= 30) throw new check.Bad('A villa can have up to 30 photos.');
    const { bytes, meta } = await prepare(req.body), kept = await files.save(bytes);
    const role = ['day', 'evening'].find((r) => !v.photos.some((x) => x.role === r)) ?? '';
    const now = await db.villas.findOneAndUpdate(req.key, { $push: { photos: { id: randomUUID(), role, caption: '', ...kept, ...meta } }, $set: { updated_at: new Date() } }, isNew);
    if (!now) { await files.drop([kept]); return gone(res, 'villa'); }
    res.status(201).json(out(now));
  });
  admin.use(json);

  admin.get('/me', (req, res) => res.json({ email: req.user.email, stages, sources, statuses }));
  admin.post('/password', a.password);

  admin.get('/villas', async (req, res) => res.json((await db.villas.find().sort({ position: 1, _id: 1 }).toArray()).map(out)));
  admin.get('/villas/:id', async (req, res) => { const v = await db.villas.findOne(req.key); v ? res.json(out(v)) : gone(res, 'villa'); });
  admin.post('/villas', async (req, res) => {
    const last = await db.villas.findOne({}, { sort: { position: -1 } }), v = { ...check.villa(req.body), photos: [], published: false, position: (last?.position ?? -1) + 1, updated_at: new Date() };
    await db.villas.insertOne(v); res.status(201).json(out(v));
  });
  admin.post('/villas/order', async (req, res) => { const ids = check.ids(req.body?.ids).filter((x) => /^[0-9a-f]{24}$/.test(x)); if (ids.length) await db.villas.bulkWrite(ids.map((x, position) => ({ updateOne: { filter: { _id: new ObjectId(x) }, update: { $set: { position } } } }))); res.json({ ok: true }); });
  admin.patch('/villas/:id', async (req, res) => {
    const old = await db.villas.findOne(req.key); if (!old) return gone(res, 'villa');
    const v = check.villa({ ...old, ...req.body }); if (v.published) check.ready(v, old.photos);
    const now = await db.villas.findOneAndUpdate(req.key, { $set: { ...v, updated_at: new Date() } }, isNew); if (!now) return gone(res, 'villa');
    if (v.slug !== old.slug) await db.enquiries.updateMany({ villas: old.slug }, { $set: { 'villas.$': v.slug } });
    res.json(out(now));
  });
  admin.delete('/villas/:id', async (req, res) => { const v = await db.villas.findOneAndDelete(req.key); if (v) await files.drop(v.photos); res.json({ ok: true }); });

  // Every change to photos goes through here. If someone else saved in between, it starts again from their version.
  const photos = async (req, res, change) => {
    for (let i = 0; i < 4; i++) {
      const v = await db.villas.findOne(req.key); if (!v) return gone(res, 'villa');
      const next = change(v.photos); if (!next) return gone(res, 'photo');
      if (v.published && !next.some((p) => p.role === 'day')) throw new check.Bad('A villa on the website needs a daytime photo. Choose another photo as the daytime one first.');
      const now = await db.villas.findOneAndUpdate({ ...req.key, photos: v.photos }, { $set: { photos: next, updated_at: new Date() } }, isNew);
      if (now) { await files.drop(v.photos.filter((p) => !next.some((n) => n.id === p.id))); return res.json(out(now)); }
    }
    res.status(409).json({ error: 'These photos were changed at the same time by someone else. Try again.' });
  };
  admin.patch('/villas/:id/photos/:photo', (req, res) => photos(req, res, (list) => {
    const p = list.find((x) => x.id === req.params.photo); if (!p) return null;
    const role = check.role(req.body?.role ?? p.role), caption = check.caption(req.body?.caption ?? p.caption);
    return list.map((x) => (x === p ? { ...x, role, caption } : role && x.role === role ? { ...x, role: '' } : x)); // one daytime and one evening photo at most
  }));
  admin.post('/villas/:id/photos/order', (req, res) => { const ids = check.ids(req.body?.ids); return photos(req, res, (list) => inOrder(list, ids)); });
  admin.delete('/villas/:id/photos/:photo', (req, res) => photos(req, res, (list) => (list.some((x) => x.id === req.params.photo) ? list.filter((x) => x.id !== req.params.photo) : null)));

  // enquiries: each one carries its own history in `events`, newest last
  const event = (kind, body, req) => ({ id: randomUUID(), kind, body, by: req.user.email, at: new Date() });
  admin.get('/enquiries', async (req, res) => res.json((await db.enquiries.find({}, { projection: { events: 0 } }).sort({ created_at: -1 }).toArray()).map(out)));
  admin.get('/enquiries/:id', async (req, res) => { const e = await db.enquiries.findOne(req.key); e ? res.json(out(e)) : gone(res, 'enquiry'); });
  admin.post('/enquiries', async (req, res) => {
    const p = check.person(req.body, { loose: true }), source = check.source(req.body?.source), now = new Date(), e = { ...p, stage: 'new', source, follow_up: null, created_at: now, updated_at: now, events: [event('created', source, req)] };
    await db.enquiries.insertOne(e); res.status(201).json(out(e));
  });
  admin.patch('/enquiries/:id', async (req, res) => {
    const b = req.body ?? {}, set = { updated_at: new Date() }, log = [], old = await db.enquiries.findOne(req.key); if (!old) return gone(res, 'enquiry');
    if (['name', 'phone', 'email', 'note', 'people', 'when', 'villas'].some((k) => k in b)) Object.assign(set, check.person({ ...old, ...b }, { loose: true }));
    if ('stage' in b) { set.stage = check.stage(b.stage); if (set.stage !== old.stage) log.push(event('stage', `${label(old.stage)} to ${label(set.stage)}`, req)); }
    if ('follow_up' in b) { set.follow_up = check.followUp(b.follow_up); if (set.follow_up !== old.follow_up) log.push(event('follow', set.follow_up ?? '', req)); }
    const e = await db.enquiries.findOneAndUpdate(req.key, { $set: set, ...(log.length ? { $push: { events: { $each: log } } } : {}) }, isNew); e ? res.json(out(e)) : gone(res, 'enquiry');
  });
  admin.post('/enquiries/:id/notes', async (req, res) => { const e = await db.enquiries.findOneAndUpdate(req.key, { $push: { events: event('note', check.note(req.body?.note), req) }, $set: { updated_at: new Date() } }, isNew); e ? res.status(201).json(out(e)) : gone(res, 'enquiry'); });
  admin.delete('/enquiries/:id', async (req, res) => { await db.enquiries.deleteOne(req.key); res.json({ ok: true }); });

  app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use((e, req, res, go) => {
    if (res.headersSent) return go(e);
    if (e instanceof check.Bad) return res.status(400).json({ error: e.message });
    if (e.code === 11000) return res.status(400).json({ error: 'Another villa already uses this page address. Change one of them.' });
    if (e.type === 'entity.too.large') return res.status(413).json({ error: 'This file is too large. Use one under 25 MB.' });
    if (e.status >= 400 && e.status < 500) return res.status(e.status).json({ error: 'This request could not be read.' });
    console.error(e); res.status(500).json({ error: 'Something went wrong on the server. Try again in a minute.' });
  });
  return app;
}
