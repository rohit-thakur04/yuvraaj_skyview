'use client';
import { useRef } from 'react';
import { gsap, useGSAP, calm } from '@/lib/motion';
import { WaveLink } from '../Buttons';
import Contours from '../Contours';
import Surface from '../Surface';

// Distances drawn to scale as ripples around Rajapur; each town sits in its true direction.
const K = 2.05, RIPPLES = [20, 40, 55, 80, 100];
const towns = [{ name: 'Ratnagiri', km: 55, bearing: -31, anchor: 'end', dx: -14, dy: -8 }, { name: 'Kolhapur', km: 100, bearing: 86, anchor: 'end', dx: -16, dy: -12 }];

export default function Place() {
  const root = useRef(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.timeline({ scrollTrigger: { trigger: '.ripples', start: 'top 78%', once: true } })
      .from('.ripples__c', { scale: 0, autoAlpha: 0, svgOrigin: '0 0', duration: 1.8, stagger: 0.14 })
      .from('.ripples__home', { scale: 0, svgOrigin: '0 0', duration: 0.9, ease: 'back.out(2)' }, 0.1)
      .from('.ripples__town', { autoAlpha: 0, duration: 0.8, stagger: 0.2 }, 0.9);
  }, { scope: root });
  return (
    <section ref={root} className="place on-light" data-tone="light">
      <Contours />
      <div className="place__in wrap">
        <div className="place__text">
          <Surface className="t-1">Rajapur, where the Konkan keeps its own time</Surface>
          <p className="t-lead">An old port town on the Arjuna river, in Ratnagiri district. Its trading days go back to the time of Chhatrapati Shivaji Maharaj, and its food, festivals and mango orchards are still at the centre of daily life.</p>
          <p>Nearby are the hot springs at Unhale, and the Rajapur Ganga, a spring that fills fourteen rock-cut tanks and then goes quiet again, usually for two or three years.</p>
          <WaveLink href="/story">Read about the place</WaveLink>
        </div>
        <figure className="place__map">
          <svg className="ripples" viewBox="-212 -212 424 424" role="img" aria-label="Rajapur is about 55 kilometres by road from Ratnagiri and about 100 kilometres from Kolhapur">
            {RIPPLES.map((km) => <circle key={km} className="ripples__c" r={km * K} data-town={towns.some((t) => t.km === km) || undefined} />)}
            {towns.map((t) => { const a = t.bearing * Math.PI / 180, x = +(Math.sin(a) * t.km * K).toFixed(1), y = +(-Math.cos(a) * t.km * K).toFixed(1); return <g key={t.name} className="ripples__town"><circle cx={x} cy={y} r="4.5" /><text x={x + t.dx} y={y + t.dy} textAnchor={t.anchor}><tspan className="ripples__name">{t.name}</tspan><tspan x={x + t.dx} dy="17">{t.km} km</tspan></text></g>; })}
            <g className="ripples__home"><image href="/brand/leaf.webp" x="-17" y="-17" width="34" height="34" /></g>
            <text className="ripples__name" y="38" textAnchor="middle">Rajapur</text>
          </svg>
          <figcaption className="t-small">By road from Rajapur town, approximate. Trains on the Konkan Railway stop at Rajapur Road.</figcaption>
        </figure>
      </div>
    </section>
  );
}
