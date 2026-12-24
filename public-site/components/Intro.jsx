'use client';
import { useRef } from 'react';
import { gsap, useGSAP, calm, markOpened } from '@/lib/motion';
import { Mark } from './Logo';

// Once per visit the logo draws itself, then its circle opens onto the page.
export default function Intro() {
  const el = useRef(null);
  useGSAP(() => {
    const done = () => { document.documentElement.dataset.intro = 'done'; try { sessionStorage.setItem('seasky-intro', '1'); } catch {} };
    if (document.documentElement.dataset.intro === 'done' || calm()) { done(); markOpened(); return; }
    const m = el.current.querySelector('.mark'), r = m.getBoundingClientRect(), k = r.width / 312, cx = r.left + 156 * k, cy = r.top + 104 * k;
    gsap.set(el.current, { '--hx': `${cx}px`, '--hy': `${cy}px`, animation: 'none' });
    gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: done })
      .set(m, { autoAlpha: 1 })
      .fromTo('.mark__draw--ring', { strokeDasharray: '0 100' }, { strokeDasharray: '100 0', duration: 0.95 }, 0)
      .fromTo('.mark__draw--wave', { strokeDasharray: '0 200' }, { strokeDasharray: '102 200', duration: 0.7 }, 0.35)
      .fromTo('.mark__ocean path', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.6, stagger: 0.09, ease: 'tide' }, 0.62)
      .add('open', 1.5)
      .to('.mark__ocean path', { scaleX: 0, autoAlpha: 0, duration: 0.35, stagger: { each: 0.05, from: 'end' } }, 'open-=0.1')
      .to('.mark__sky', { x: 260, autoAlpha: 0, duration: 0.55 }, 'open-=0.1')
      .fromTo(el.current, { '--hole': `${84 * k}px` }, { '--hole': `${Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 20}px`, duration: 1.05, ease: 'sun' }, 'open')
      .to('.mark__sun', { scale: 9, autoAlpha: 0, svgOrigin: '0 0', duration: 0.95, ease: 'sun' }, 'open')
      .call(markOpened, null, 'open+=0.3');
  }, { scope: el });
  return <div ref={el} className="intro" aria-hidden="true"><Mark /></div>;
}
