import { revalidateTag } from 'next/cache';
import { API } from '@/lib/data';

// The admin calls this after a change to a villa, so that visitors see it straight away. The backend decides who is signed in.
export async function POST(req) {
  if (!API || req.headers.get('x-seasky') !== 'admin') return Response.json({ error: 'Not allowed.' }, { status: 403 });
  const me = await fetch(`${API}/api/admin/me`, { headers: { cookie: req.headers.get('cookie') ?? '' }, cache: 'no-store', signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!me?.ok) return Response.json({ error: 'Not allowed.' }, { status: 401 });
  revalidateTag('villas', { expire: 0 }); return Response.json({ ok: true });
}
