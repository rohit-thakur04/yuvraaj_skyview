import Image from 'next/image';
import StoryHero from '@/components/StoryHero';
import Sundown from '@/components/Sundown';
import Surface from '@/components/Surface';
import { photo } from '@/lib/photos';

export const metadata = { title: 'The place', description: 'Rajapur on the Konkan coast: an old port, a spring that comes and goes, mango summers and how to get here.', alternates: { canonical: '/story' } };

const seasons = [
  { key: 'place/garden', name: 'Cool and clear', months: 'October to February', text: 'Dry days and easy evenings outdoors. This is when most people visit the coast.' },
  { key: 'place/mango', name: 'Mango summer', months: 'March to May', text: 'Hot, bright and sweet. Alphonso mangoes from Ratnagiri carry a protected origin tag, and the whole district waits for them.' },
  { key: 'place/wave', name: 'The rains', months: 'June to September', text: 'The sea turns loud and the hills turn green almost overnight. July is the wettest month.' },
];
const ways = [['By train', 'Rajapur Road is the nearest station, on the Konkan Railway.'], ['By road', 'National Highway 66, the Mumbai to Goa road, passes through Rajapur, between Lanja and Kankavli.'], ['From nearby', 'Ratnagiri is about 55 km away by road and Kolhapur about 100 km.']];

export default function Story() {
  return (
    <>
      <StoryHero />
      <section className="port on-light" data-tone="light">
        <div className="port__text wrap">
          <Surface className="t-1">Ships came here for pepper and cotton</Surface>
          <div><p className="t-lead">Rajapur grew up on the Arjuna river, close enough to the coast for boats to reach it. It was one of the old trading ports of the Konkan.</p><p>In the 1600s the English East India Company kept a trading house in the town, and Chhatrapati Shivaji Maharaj’s forces raided it. The big ships are long gone. The pace they left behind is the reason to come.</p></div>
        </div>
        <div className="port__pic"><Image src="/place/bay.webp" alt="A wide bay with hills behind it" fill sizes="100vw" quality={85} /></div>
      </section>
      <section className="spring on-dark" data-tone="dark">
        <div className="wrap"><Surface className="t-1">A river that visits every two or three years</Surface><p className="t-lead">The Rajapur Ganga is a spring that rises without a fixed date, fills fourteen rock-cut tanks and then goes away again. People travel a long way to bathe in it while it lasts. There are hot springs close by, at Unhale.</p></div>
      </section>
      <section className="seasons on-light" data-tone="light" aria-labelledby="seasons-title">
        <div className="wrap"><Surface className="t-1" id="seasons-title">Three seasons, three different seas</Surface>
          <ul>{seasons.map((s) => { const p = photo(s.key); return <li key={s.key}><div className="seasons__pic" style={{ backgroundColor: p.tint }}><Image src={p.src} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" quality={85} /></div><h3 className="t-2">{s.name}</h3><p className="seasons__when">{s.months}</p><p>{s.text}</p></li>; })}</ul>
        </div>
      </section>
      <section className="ways on-light" data-tone="light"><div className="ways__in wrap"><Surface className="t-1">Getting to Rajapur</Surface><dl>{ways.map(([k, v]) => <div key={k}><dt className="t-3">{k}</dt><dd>{v}</dd></div>)}</dl></div></section>
      <Sundown second={['/villas', 'See the villas']} />
    </>
  );
}
