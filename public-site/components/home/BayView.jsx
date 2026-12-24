'use client';
import { useState } from 'react';
import { collectionOrder, collections } from '@/lib/collections';
import { plural, price } from '@/lib/format';
import BayMap from '../BayMap';
import { Letters, TideButton } from '../Buttons';
import Surface from '../Surface';
import TideLink from '../TideLink';
import { useVillas } from '../Villas';

// Where each house stands. The list and the picture answer to each other.
export default function BayView() {
  const { villas } = useVillas(), [on, setOn] = useState(null);
  return (
    <section className="bayview on-dark" data-tone="dark" aria-labelledby="bay-title">
      <div className="bayview__map"><BayMap on={on} onPoint={setOn} /></div>
      <div className="bayview__side">
        <Surface className="t-1" id="bay-title">Beach, grove or ridge</Surface>
        <p className="t-lead">The site climbs from the sand to the ridge behind it. Every name here is marked on the picture.</p>
        {collectionOrder.filter((k) => villas.some((v) => v.collection === k)).map((k) => (
          <div key={k} className="index">
            <h3 className="index__zone">{collections[k].where}</h3>
            <ul>
              {villas.filter((v) => v.collection === k).map((v) => (
                <li key={v.slug}>
                  <TideLink href={`/villas/${v.slug}`} className="index__row" data-on={on === v.slug || undefined} onPointerEnter={() => setOn(v.slug)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(v.slug)} onBlur={() => setOn(null)}>
                    <Letters kind="ripple">{v.name}</Letters>
                    <span className="index__facts"><span>{plural(v.beds, 'bedroom')}</span><span className="num">{v.status === 'Available' ? price(v.price) : v.status}</span></span>
                  </TideLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <TideButton href="/villas?view=map">Open the full map</TideButton>
      </div>
    </section>
  );
}
