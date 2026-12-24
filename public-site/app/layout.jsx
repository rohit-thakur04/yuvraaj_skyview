import localFont from 'next/font/local';
import { site } from '@/lib/site';
import '@/styles/base.css';

const forum = localFont({ src: './fonts/forum-latin.woff2', weight: '400', variable: '--font-forum', display: 'swap', adjustFontFallback: 'Times New Roman' });
const montserrat = localFont({ src: './fonts/montserrat-latin.woff2', weight: '400 600', variable: '--font-montserrat', display: 'swap' });
// These two only cover a few signs each, so browsers fetch them when a page needs one
const rupee = localFont({ src: './fonts/montserrat-latin-ext.woff2', weight: '400 600', variable: '--font-rupee', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4, U+2113' }] });
const marathi = localFont({ src: './fonts/tiro-devanagari-marathi.woff2', weight: '400', variable: '--font-marathi', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0900-097F, U+200C-200D, U+25CC' }] });

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, Rajapur`, template: `%s | ${site.shortName}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN', images: [{ url: '/brand/share.jpg', width: 1200, height: 630, alt: 'SeaSky Royal Beach Villa: a palm-lined pool that opens to the sea' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport = { themeColor: '#021b2e' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={[forum, montserrat, rupee, marathi].map((f) => f.variable).join(' ')} suppressHydrationWarning>
      <body className="on-light">{children}</body>
    </html>
  );
}
