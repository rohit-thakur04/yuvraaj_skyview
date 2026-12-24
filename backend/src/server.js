import { connect } from './db.js';
import { createApp } from './app.js';
import { store } from './pictures.js';
import { seed } from './seed.js';

const dir = process.env.DATA_DIR ?? '.data', files = store({ dir }), db = await connect({ dir }); await seed(db);
const port = process.env.PORT ?? 4000, server = createApp(db, files).listen(port, (e) => { if (e) throw e; console.log(`SeaSky backend on port ${port}`); });
for (const s of ['SIGTERM', 'SIGINT']) process.once(s, () => { server.close(async () => { await db.close(); process.exit(0); }); server.closeIdleConnections(); setTimeout(() => process.exit(0), 8000).unref(); });
