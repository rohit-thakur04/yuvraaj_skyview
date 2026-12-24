import { collections } from '@/lib/collections';
import BayMap from '../BayMap';
import { WaveLink } from '../Buttons';
import Surface from '../Surface';
import { join } from '@/lib/words';

// Where the house stands: the aerial picture, moved so that its marker sits in clear view
const SAY = { ocean: (n) => `${n} is on the beach`, sun: (n) => `${n} is in the palm grove`, sky: (n) => `${n} is up on the ridge` };

export default function Spot({ villa: v, villas }) {
  const near = villas.filter((o) => o.collection === v.collection && o.slug !== v.slug).map((o) => o.name);
  return (
    <section className="spot on-dark" data-side={v.at[0] < 45 ? 'right' : 'left'} data-tone="light" aria-label={`Where ${v.name} stands`} style={{ '--x': v.at[0] / 100, '--y': v.at[1] / 100 }}>
      <BayMap on={v.slug} only />
      <div className="spot__text on-light">
        <Surface className="t-2">{SAY[v.collection](v.name)}</Surface>
        <p>{collections[v.collection].line} {near.length > 0 && `${join(near)} ${near.length > 1 ? 'share' : 'shares'} this part of the site.`}</p>
        <WaveLink href={`/villas?view=map&collection=${v.collection}`}>See the {collections[v.collection].name} villas on the map</WaveLink>
      </div>
    </section>
  );
}
