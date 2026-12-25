'use client';
import { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP, ScrollTrigger, calm } from '@/lib/motion';
import { collectionOrder, collections } from '@/lib/collections';
import { price } from '@/lib/format';
import { WaveLink } from '../Buttons';
import { Mark } from '../Logo';
import Surface from '../Surface';
import { useVillas } from '../Villas';
import { join } from '@/lib/words';

// The brand book reads the logo as ocean, sun and sky. Each part stands for one group of villas,
// and the ring of the logo becomes a porthole onto it.
const say = { ocean: 'The three lines under the sun are the ocean.', sun: 'The circle is the sun.', sky: 'The curve that crosses it is the sky.' };

export default function Trio() {
  const { villas } = useVillas(), root = useRef(null);
  useGSAP(() => {
    const stage = root.current.querySelector('.trio__stage'), mark = stage.querySelector('.mark'), lit = (k) => { stage.dataset.lit = k; mark.dataset.lit = k; };
    gsap.utils.toArray('.trio__item').forEach((n) => ScrollTrigger.create({ trigger: n, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) lit(n.dataset.part); } }));
    ScrollTrigger.create({ trigger: '.trio__say', start: 'top bottom', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) lit('all'); } });
    if (calm()) return;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'top -10%', scrub: 0.3 } })
      .fromTo('.trio__stage .mark__draw--ring', { strokeDasharray: '0 100' }, { strokeDasharray: '100 0', duration: 1 }, 0)
      .fromTo('.trio__stage .mark__draw--wave', { strokeDasharray: '0 200' }, { strokeDasharray: '102 200', duration: 0.8 }, 0.45)
      .fromTo('.trio__stage .mark__ocean path', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.5, stagger: 0.12, clearProps: 'transform' }, 0.7);
  }, { scope: root });

  return (
    <section ref={root} className="trio on-dark" data-tone="dark" aria-label="Ocean, Sun and Sky villas">
      <div className="trio__stage" data-lit="all" aria-hidden="true">
        <span className="trio__glow trio__glow--ocean" /><span className="trio__glow trio__glow--sun" /><span className="trio__glow trio__glow--sky" />
        <div className="trio__mark">
          <div className="trio__port">
            <span className="trio__in trio__in--sky"><Image src="/brand/sky.webp" alt="" fill sizes="(max-width: 860px) 60vw, 34vw" /></span>
            <span className="trio__in trio__in--sun" />
            <span className="trio__in trio__in--ocean rise"><Image src="/brand/ocean.webp" alt="" fill sizes="(max-width: 860px) 60vw, 34vw" /></span>
          </div>
          <Mark />
        </div>
      </div>
      <div className="trio__list wrap">
        <div className="trio__say"><Surface className="t-1">A place of royal lifestyle, for the royal in you</Surface><p className="t-lead">Our logo is a map of the site. Each part of it is a place to live.</p></div>
        {collectionOrder.map((k) => {
          const set = villas.filter((v) => v.collection === k), c = collections[k];
          return (
            <article key={k} className="trio__item" data-part={k}>
              <p className="trio__what t-small">{say[k]}</p>
              <Surface as="h3" className="t-hero">{c.name}</Surface>
              <p className="t-lead"><strong>{c.where}.</strong> {c.line}</p>
              {set.length > 0 && <p className="trio__names">{join(set.map((v) => v.name))}, from <span className="num">{price(Math.min(...set.map((v) => v.price)))}</span></p>}
              <WaveLink href={`/villas?collection=${k}`}>See the {c.name} villas</WaveLink>
            </article>
          );
        })}
      </div>
    </section>
  );
}
