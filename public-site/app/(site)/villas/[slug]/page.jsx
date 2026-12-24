import { notFound } from 'next/navigation';
import { SunButton, TideButton } from '@/components/Buttons';
import Sundown from '@/components/Sundown';
import Surface from '@/components/Surface';
import VillaCard from '@/components/VillaCard';
import FloorPlan from '@/components/villa/FloorPlan';
import Gallery from '@/components/villa/Gallery';
import Spot from '@/components/villa/Spot';
import VillaHero from '@/components/villa/VillaHero';
import { area, plural, price } from '@/lib/format';
import { brief, getVillas } from '@/lib/data';
import { site, whatsappLink } from '@/lib/site';
import { collections } from '@/lib/collections';
import { allVillas, cap } from '@/lib/words';

const getVilla = async (slug) => (await getVillas()).find((v) => v.slug === slug);
export const generateStaticParams = async () => (await getVillas()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params, v = await getVilla(slug); if (!v) return {};
  const title = `${v.name}, ${v.beds}-bedroom villa`, description = `${v.line} ${plural(v.beds, 'bedroom')}, ${area(v.built)}, ${collections[v.collection].where.toLowerCase()} at Rajapur on the Konkan coast.`;
  return { title, description, alternates: { canonical: `/villas/${slug}` }, openGraph: { title: `${v.name} at ${site.shortName}`, description, images: [{ url: v.day.share, width: 1200, height: 630, alt: v.name }] } };
}

// Search engines get prices only once the villas are real
const forSearch = (v) => ({ '@context': 'https://schema.org', '@type': 'SingleFamilyResidence', name: `${v.name}, ${site.name}`, description: v.about, url: `${site.url}/villas/${v.slug}`, image: v.photos.map((p) => new URL(p.src, site.url).href), numberOfBedrooms: v.beds, numberOfBathroomsTotal: v.baths, floorSize: { '@type': 'QuantitativeValue', value: v.built, unitCode: 'FTK' }, address: { '@type': 'PostalAddress', addressLocality: 'Rajapur', addressRegion: 'Maharashtra', addressCountry: 'IN' } });

export default async function Villa({ params }) {
  const { slug } = await params, v = await getVilla(slug); if (!v) notFound();
  const villas = await getVillas(), floors = v.plan.filter((f) => f.rooms.some((r) => r[5] !== 'open')).length;
  const facts = [['Bedrooms', v.beds], ['Bathrooms', v.baths], ['Built-up area', area(v.built)], ...(v.plot ? [['Plot', area(v.plot)]] : []), ...(floors ? [['Floors', floors]] : []), ['Where', collections[v.collection].where]];
  const gap = (o) => Math.hypot(o.at[0] - v.at[0], (o.at[1] - v.at[1]) * 1.25), next = villas.filter((o) => o.slug !== slug).sort((a, b) => gap(a) - gap(b)).slice(0, 2).map(brief);
  return (
    <>
      <VillaHero key={slug} villa={v} />
      <section className="about on-light" data-tone="light">
        <div className="about__in wrap">
          <div className="about__text">
            <Surface className="t-1">{v.line}</Surface>
            <p className="t-lead">{v.about}</p>
            <ul className="about__list">{v.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <aside className="about__facts" aria-label="Price and size">
            <p className="about__price num">{price(v.price)}</p>
            <p className="t-small">{v.status === 'Available' ? 'Available now' : `${v.status}. Ask us to call you if that changes.`}</p>
            <dl>{facts.map(([k, x]) => <div key={k}><dt>{k}</dt><dd className="num">{x}</dd></div>)}</dl>
            <div className="about__cta"><SunButton href={`/visit?villas=${v.slug}`}>Visit {v.name}</SunButton><TideButton href={whatsappLink(`Hello SeaSky, I would like to know more about ${v.name} (${plural(v.beds, 'bedroom')}).`)}>Ask on WhatsApp</TideButton></div>
            {site.sampleListings && <p className="t-small">Sample price, sizes and plan, until the final list is published.</p>}
          </aside>
        </div>
      </section>
      <Gallery villa={v} />
      {v.plan.length > 0 && <FloorPlan key={`${slug}-plan`} villa={v} sample={site.sampleListings} />}
      <Spot villa={v} villas={villas} />
      {next.length > 0 && <section className="next on-light" data-tone="light" aria-labelledby="next-title">
        <div className="wrap"><Surface className="t-2" id="next-title">Next door to {v.name}</Surface><ul className="next__row">{next.map((o) => <li key={o.slug}><VillaCard villa={o} sizes="(max-width: 700px) 150vw, 62vw" /></li>)}</ul></div>
      </section>}
      <Sundown title={`See ${v.name} at sunset`} text="Tell us when you can travel. We will open the house, walk you through it and stay for the last light." cta={[`/visit?villas=${v.slug}`, `Visit ${v.name}`]} second={['/villas', cap(allVillas(villas.length))]} />
      {!site.sampleListings && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(forSearch(v)).replace(/</g, '\\u003c') }} />}
    </>
  );
}
