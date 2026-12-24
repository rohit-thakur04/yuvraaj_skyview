'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { area, plural, price } from '@/lib/format';
import { canHover } from '@/lib/motion';
import SaveButton from './SaveButton';
import TideLink from './TideLink';

// Daylight by default. Point at a villa, or on a phone bring it to the middle of the screen, and its evening comes in like the tide.
export default function VillaCard({ villa: v, sizes = '(max-width: 700px) 100vw, 34vw', priority, heading: H = 'h3' }) {
  const el = useRef(null), { day, evening: eve } = v, at = (p) => ({ objectPosition: `${p.focus[1][0] * 100}% ${p.focus[0][1] * 100}%` });
  useEffect(() => {
    if (canHover()) return;
    const io = new IntersectionObserver(([e]) => { el.current.dataset.eve = e.isIntersecting ? '1' : ''; }, { rootMargin: '-42% -30% -42% -30%' });
    io.observe(el.current); return () => io.disconnect();
  }, []);
  return (
    <article ref={el} className="vcard on-dark" data-status={v.status}>
      <TideLink href={`/villas/${v.slug}`} className="vcard__link">
        <span className="vcard__pic" style={{ backgroundColor: day.tint }}>
          <Image src={day.src} alt={`${v.name}: ${day.caption}`} fill sizes={sizes} quality={85} preload={priority} style={at(day)} />
          <span className="vcard__lead rise" /><span className="rise rise--foam" />
          <span className="vcard__eve rise"><Image src={eve.src} alt="" fill sizes={sizes} quality={85} loading={priority ? 'eager' : 'lazy'} style={at(eve)} /></span>
        </span>
        <span className="vcard__text">
          <H className="vcard__name">{v.name}</H>
          <span className="vcard__mean">{v.meaning}</span>
          <span className="vcard__facts"><span>{plural(v.beds, 'bedroom')}</span><span className="num">{area(v.built)}</span></span>
          <span className="vcard__price num">{price(v.price)}</span>
        </span>
      </TideLink>
      {v.status !== 'Available' && <span className="vcard__status">{v.status}</span>}
      <SaveButton slug={v.slug} name={v.name} />
    </article>
  );
}
