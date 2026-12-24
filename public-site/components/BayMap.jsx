'use client';
import { useState } from 'react';
import Image from 'next/image';
import { collections } from '@/lib/collections';
import { plural, price } from '@/lib/format';
import LivePhoto from './LivePhoto';
import TideLink from './TideLink';
import { useVillas } from './Villas';

const SHOTS = ['place/aerial'];

// The shore from the air with a marker for every villa. `on` is the villa being pointed at, here or in a list beside it.
export default function BayMap({ list, on, onPoint, only }) {
  const { villas } = useVillas(), [own, setOwn] = useState(null), now = on === undefined ? own : on, point = onPoint ?? setOwn, shown = new Set((list ?? villas).map((v) => v.slug));
  return (
    <div className="bay" data-water>
      <LivePhoto shots={SHOTS} lazy alt="The shore from the air: a curve of pale sand between turquoise water and a line of palms" />
      <ul className="bay__marks">
        {villas.map((v) => {
          const off = !shown.has(v.slug), [x, y] = v.at;
          return (
            <li key={v.slug} className="pin" style={{ left: `${x}%`, top: `${y}%` }} data-on={now === v.slug || undefined} data-off={off || undefined} data-low={y > 90 || undefined} data-side={x < 30 ? 'right' : x > 70 ? 'left' : 'mid'}>
              <TideLink href={`/villas/${v.slug}`} className="pin__dot" aria-label={`${v.name}, ${collections[v.collection].where.toLowerCase()}, ${plural(v.beds, 'bedroom')}, ${price(v.price)}`} tabIndex={off ? -1 : undefined} onPointerEnter={() => point(v.slug)} onPointerLeave={() => point(null)} onFocus={() => point(v.slug)} onBlur={() => point(null)}>
                <span className="pin__name">{v.name}</span>
              </TideLink>
              {!only && (
                <span className="pin__card" aria-hidden="true">
                  <span className="pin__pic">{now === v.slug && <Image src={v.day.src} alt="" width={440} height={300} sizes="240px" />}</span>
                  <span className="pin__info"><strong className="t-3">{v.name}</strong><span>{plural(v.beds, 'bedroom')}</span><span className="num">{price(v.price)}</span></span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
