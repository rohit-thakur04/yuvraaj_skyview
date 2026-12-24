import { site, telLink, whatsappLink } from '@/lib/site';
import { collectionOrder, collections } from '@/lib/collections';
import { getVillas } from '@/lib/data';
import { allVillas, cap } from '@/lib/words';
import { Letters, WaveLink } from './Buttons';
import { Mark, Wordmark } from './Logo';
import TideLink from './TideLink';

const STRIPS = 18;
const links = [['/villas'], ...collectionOrder.map((c) => [`/villas?collection=${c}`, `${collections[c].name} villas`]), ['/story', 'The place'], ['/visit', 'Arrange a visit']];

export default async function Footer() {
  const n = (await getVillas()).length, pages = links.map(([href, label]) => [href, label ?? cap(allVillas(n))]);
  return (
    <footer className="footer on-dark" data-tone="dark">
      <div className="footer__grid wrap">
        <div className="footer__brand"><Mark title="SeaSky Royal Beach Villa" /><p className="t-lead">A place of royal lifestyle,<br />for the royal in you.</p></div>
        <nav aria-label="Footer"><ul>{pages.map(([href, label]) => <li key={href}><TideLink href={href} className="footer__link"><Letters kind="ripple">{label}</Letters></TideLink></li>)}</ul></nav>
        <address className="footer__contact">
          <WaveLink href={telLink}>{site.phone}</WaveLink>
          <WaveLink href={whatsappLink('Hello SeaSky, I would like to know more about the villas.')}>Message us on WhatsApp</WaveLink>
          <WaveLink href={`mailto:${site.email}`}>{site.email}</WaveLink>
          <span className="t-small">{site.place}</span>
        </address>
      </div>
      <div className="footer__sea" aria-hidden="true">
        <Wordmark className="footer__word" />
        <div className="footer__line" />
        <div className="footer__refl">{Array.from({ length: STRIPS }, (_, i) => <span key={i} style={{ '--i': i, '--n': STRIPS }}><Wordmark /></span>)}</div>
      </div>
      <div className="footer__end wrap t-small">
        {site.sampleListings && <p>Photographs on this site are for illustration. They do not show Rajapur or the finished villas. Names, plans, areas and prices are samples until the final list is published.</p>}
        {site.rera.number && <p className="footer__rera">{site.rera.qr && <img src={site.rera.qr} alt="MahaRERA QR code" width="72" height="72" />}MahaRERA registration {site.rera.number}<br />maharera.maharashtra.gov.in</p>}
        <p>© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  );
}
