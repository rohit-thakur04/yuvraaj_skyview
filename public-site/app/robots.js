import { site } from '@/lib/site';

// Sample prices should not end up in search results, so the site stays out of them until sampleListings is false.
export default function robots() { return { rules: { userAgent: '*', [site.sampleListings ? 'disallow' : 'allow']: '/', ...(site.sampleListings ? {} : { disallow: '/admin' }) }, sitemap: `${site.url}/sitemap.xml` }; }
