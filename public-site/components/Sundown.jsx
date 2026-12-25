'use client';
import { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP, ScrollTrigger, calm } from '@/lib/motion';
import { SunButton, TideButton } from './Buttons';
import Sea from './Sea';
import Surface from './Surface';

// The end of every page is the logo come to life: a sun of gold leaf goes down behind the sea, and the sea runs on into the footer.
export default function Sundown({ title = 'Come and see one evening for yourself', text = 'Tell us which villas you like and when you can travel. We will walk you through them and stay for the sunset.', cta = ['/visit', 'Arrange a visit'], second }) {
  const root = useRef(null), sea = useRef(null);
  useGSAP(() => {
    if (calm()) { sea.current?.glow(0.7); return; }
    gsap.fromTo('.sundown__sun', { yPercent: -46, rotate: -16 }, { yPercent: 6, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.sundown__scene', start: 'top 92%', end: 'bottom 94%', scrub: 0.3 } });
    ScrollTrigger.create({ trigger: '.sundown__scene', start: 'top 70%', end: 'bottom 90%', onUpdate: (s) => sea.current?.glow(s.progress ** 1.3 * 1.1) });
  }, { scope: root });
  return (
    <section ref={root} className="sundown on-light" data-tone="light">
      <div className="sundown__text wrap"><Surface className="t-1">{title}</Surface><p className="t-lead">{text}</p><div className="sundown__cta"><SunButton href={cta[0]}>{cta[1]}</SunButton>{second && <TideButton href={second[0]}>{second[1]}</TideButton>}</div></div>
      <div className="sundown__scene" aria-hidden="true">
        <div className="sundown__sun"><Image src="/brand/leaf.webp" alt="" width={1000} height={1000} sizes="(max-width: 700px) 70vw, 36vw" /></div>
        <Sea ref={sea} className="sundown__sea" />
      </div>
    </section>
  );
}
