// First start only: the sample villas, and the first admin account from ADMIN_EMAIL and ADMIN_PASSWORD
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setPassword } from './auth.js';

export async function seed(db) {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
  if (!(await db.users.findOne({}))) { if (email && pw) { await setPassword(db, email, pw); console.log('Created the admin account.'); } else console.warn('No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.'); }
  if (await db.flags.findOne({ _id: 'villas' })) return; // so deleted samples stay deleted
  const list = JSON.parse(await readFile(new URL('../seed/villas.json', import.meta.url), 'utf8'));
  for (const [position, v] of list.entries()) await db.villas.updateOne({ slug: v.slug }, { $setOnInsert: { ...v, photos: v.photos.map((p) => ({ id: randomUUID(), share: p.src.replace(/[^/]+$/, 'share.jpg'), ...p })), published: true, position, updated_at: new Date() } }, { upsert: true });
  await db.flags.insertOne({ _id: 'villas', at: new Date() }); console.log(`Added ${list.length} sample villas.`);
}
