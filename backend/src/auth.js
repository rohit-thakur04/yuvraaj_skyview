import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt), DAYS = 7, COOKIE = 'seasky_admin';
const sha = (s) => createHash('sha256').update(s).digest('hex');
export const hash = async (pw) => { const salt = randomBytes(16); return `${salt.toString('hex')}:${(await derive(pw, salt, 64)).toString('hex')}`; };
const matches = async (pw, kept) => { const [salt, key] = kept.split(':'); return timingSafeEqual(await derive(pw, Buffer.from(salt, 'hex'), 64), Buffer.from(key, 'hex')); };
const nobody = await hash(randomBytes(12).toString('hex')); // so an unknown email takes as long as a wrong password

export const MIN = 10;
export const setPassword = async (db, email, pw) => {
  if (pw.length < MIN) throw new Error(`The password needs at least ${MIN} characters.`);
  const u = await db.users.findOneAndUpdate({ email: email.trim().toLowerCase() }, { $set: { pass: await hash(pw) }, $setOnInsert: { created_at: new Date() } }, { upsert: true, returnDocument: 'after' });
  await db.sessions.deleteMany({ user: u._id }); // signs out every device
};

// Counts tries per key inside a time window, in memory
export function limiter(max, minutes) {
  const seen = new Map();
  return { hit(key) {
    const now = Date.now(); if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
    const e = seen.get(key); if (!e || e.until < now) { seen.set(key, { n: 1, until: now + minutes * 60000 }); return true; }
    return ++e.n <= max;
  }, clear: (key) => seen.delete(key) };
}
// The visitor's address as passed on by the website's host. It can be faked, so every limit also has an overall cap.
export const from = (req) => String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0].trim();

const tokenOf = (req) => (req.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
const start = async (db, res, id) => {
  const token = randomBytes(32).toString('base64url');
  await db.sessions.insertOne({ _id: sha(token), user: id, expires: new Date(Date.now() + DAYS * 864e5) }); // MongoDB removes it once it expires
  res.setHeader('Set-Cookie', cookie(token, DAYS * 86400));
};

export function auth(db) {
  const near = limiter(8, 15), total = limiter(60, 15);
  return {
    async login(req, res) {
      const email = String(req.body?.email ?? '').trim().toLowerCase(), pw = String(req.body?.password ?? '').slice(0, 200), key = `${from(req)} ${email}`;
      if (!near.hit(key) || !total.hit(email)) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes and try again.' });
      const u = await db.users.findOne({ email }), ok = await matches(pw, u?.pass ?? nobody);
      if (!u || !ok) return res.status(401).json({ error: 'That email and password do not match.' });
      near.clear(key); total.clear(email); await start(db, res, u._id); res.json({ ok: true });
    },
    async logout(req, res) { const t = tokenOf(req); if (t) await db.sessions.deleteOne({ _id: sha(t) }); res.setHeader('Set-Cookie', cookie('', 0)); res.json({ ok: true }); },
    async password(req, res) {
      const { current = '', next = '' } = req.body ?? {}, u = await db.users.findOne({ _id: req.user._id });
      if (!near.hit(`pw ${u._id}`)) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes and try again.' });
      if (!(await matches(String(current), u.pass))) return res.status(400).json({ error: 'The current password is not right.' });
      if (String(next).length < MIN) return res.status(400).json({ error: `The new password needs at least ${MIN} characters.` });
      await setPassword(db, u.email, String(next)); await start(db, res, u._id); res.json({ ok: true });
    },
    async guard(req, res, go) {
      const t = tokenOf(req), s = t && (await db.sessions.findOne({ _id: sha(t), expires: { $gt: new Date() } })), u = s && (await db.users.findOne({ _id: s.user }, { projection: { email: 1 } }));
      if (!u) return res.status(401).json({ error: 'Please sign in.' });
      req.user = u; go();
    },
  };
}
// Other websites cannot add this header, so they cannot act with an admin's cookie
export const ownPage = (req, res, go) => (req.method === 'GET' || req.headers['x-seasky'] === 'admin' ? go() : res.status(403).json({ error: 'This request did not come from the admin.' }));
