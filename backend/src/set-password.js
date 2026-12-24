// npm run set-password -- you@example.com "new password"    creates the account, or changes its password and signs it out everywhere
import { connect } from './db.js';
import { setPassword } from './auth.js';

const [email, pw] = process.argv.slice(2);
if (!email || !pw) { console.error('Use: npm run set-password -- you@example.com "new password"'); process.exit(1); }
const db = await connect({ dir: process.env.DATA_DIR ?? '.data' });
try { await setPassword(db, email, pw); console.log(`Password set for ${email}.`); } catch (e) { console.error(e.message); process.exitCode = 1; } await db.close();
