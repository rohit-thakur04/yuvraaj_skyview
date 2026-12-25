// MongoDB. Uses MONGODB_URI; without one it runs a small MongoDB in ./.data so local work needs no account.
import { mkdir } from 'node:fs/promises';
import { MongoClient } from 'mongodb';

// The database named in the address, or 'seasky'. Atlas may list several servers in one address, which `new URL` cannot read.
export const nameIn = (uri) => /^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/.exec(uri)?.[1] ?? 'seasky';

export async function connect({ uri = process.env.MONGODB_URI, dir = '.data', name } = {}) {
  let local;
  if (!uri) {
    if (process.env.NODE_ENV === 'production') throw new Error('MONGODB_URI is missing. Add it in the Render dashboard.');
    const { MongoMemoryServer } = await import('mongodb-memory-server-core'); await mkdir(`${dir}/mongo`, { recursive: true });
    console.log('No MONGODB_URI, so the database is kept in the .data folder. The first start downloads MongoDB.');
    local = await MongoMemoryServer.create({ instance: { dbPath: `${dir}/mongo`, storageEngine: 'wiredTiger' } }); uri = local.getUri();
  }
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 15000, ignoreUndefined: true }).connect();
  const d = client.db(name ?? nameIn(uri));
  const db = { villas: d.collection('villas'), enquiries: d.collection('enquiries'), users: d.collection('users'), sessions: d.collection('sessions'), flags: d.collection('flags'), ping: () => d.command({ ping: 1 }), close: async () => { await client.close(); await local?.stop({ doCleanup: false }); } };
  await Promise.all([
    db.villas.createIndex({ slug: 1 }, { unique: true }), db.users.createIndex({ email: 1 }, { unique: true }),
    db.enquiries.createIndex({ created_at: -1 }), db.sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return db;
}
