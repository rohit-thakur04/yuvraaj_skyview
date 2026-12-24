import { site } from '@/lib/site';
import { getVillas } from '@/lib/data';

export default async function sitemap() { const villas = await getVillas(); return ['', '/villas', '/story', '/visit', ...villas.map((v) => `/villas/${v.slug}`)].map((p) => ({ url: `${site.url}${p}` })); }
