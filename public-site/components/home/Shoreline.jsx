'use client';
import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger } from '@/lib/motion';
import { allVillas, cap, word } from '@/lib/words';
import { TideButton } from '../Buttons';
import Surface from '../Surface';
import { useTide } from '../Tide';
import VillaCard from '../VillaCard';
import { useVillas } from '../Villas';

const SHAPES = ['wide', 'tall', 'wide', 'tall', 'square', 'wide', 'tall', 'wide', 'tall'];
const SIZE = { wide: '(max-width: 860px) 82vw, 66vh', tall: '(max-width: 860px) 82vw, 56vh', square: '(max-width: 860px) 82vw, 60vh' };

// They all float past on one long wave. On a computer, scrolling down moves you along it; on a phone you swipe.
export default function Shoreline() {
  const { villas } = useVillas(), n = villas.length, root = useRef(null), rail = useRef(null), st = useRef(null), { lenis } = useTide();
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px) and (hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const el = root.current, r = rail.current, cards = gsap.utils.toArray('.shore__card'), thread = el.querySelector('.shore__thread'), line = thread.querySelector('path');
      const travel = () => Math.max(0, r.scrollWidth - window.innerWidth); let w = 0, h = 0, spots = [], on = false;
      const size = () => { el.style.height = `${window.innerHeight + travel() * 0.72}px`; };
      const measure = () => { w = window.innerWidth; h = window.innerHeight; spots = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); thread.setAttribute('viewBox', `0 0 ${w} ${h}`); };
      el.dataset.walk = '1'; size(); measure(); ScrollTrigger.addEventListener('refreshInit', size); ScrollTrigger.addEventListener('refresh', measure);
      const t = gsap.to(r, { x: () => -travel(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
      st.current = t.scrollTrigger;

      // the swell: one curve across the screen, slowly moving, that every card rides on
      const k = () => (Math.PI * 2) / (w * 0.92), wave = (x, time) => Math.sin(x * k() - time * 0.42) * h * 0.034 + Math.sin(x * k() * 2.3 + time * 0.31) * h * 0.009;
      const float = (time) => {
        if (!on) return; const x = gsap.getProperty(r, 'x');
        cards.forEach((c, i) => { const at = spots[i] + x; if (at < -w * 0.4 || at > w * 1.4) return; const y = wave(at, time), tilt = (wave(at + 60, time) - wave(at - 60, time)) / 120; c.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotate(${(tilt * 7).toFixed(3)}deg)`; });
        let d = ''; for (let i = 0; i <= 36; i++) { const px = (i / 36) * w; d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${(h * 0.53 + wave(px, time)).toFixed(1)}`; } line.setAttribute('d', d);
      };
      gsap.ticker.add(float); const near = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => { on = s.isActive; } });
      return () => { gsap.ticker.remove(float); near.kill(); ScrollTrigger.removeEventListener('refreshInit', size); ScrollTrigger.removeEventListener('refresh', measure); cards.forEach((c) => { c.style.transform = ''; }); el.dataset.walk = ''; el.style.height = ''; st.current = null; };
    });
  }, { scope: root });

  // Tabbing to a card that is still off screen moves the page to it
  const follow = (e) => {
    const s = st.current, card = e.target.closest('.shore__card'); if (!s || !card || !e.target.matches(':focus-visible')) return;
    const x = card.offsetLeft - (window.innerWidth - card.offsetWidth) / 2, y = s.start + (s.end - s.start) * Math.min(1, Math.max(0, x / (rail.current.scrollWidth - window.innerWidth)));
    lenis() ? lenis().scrollTo(y, { duration: 0.8 }) : window.scrollTo(0, y);
  };

  return (
    <section ref={root} className="shore on-light" data-tone="light" aria-label={cap(allVillas(n))}>
      <div className="shore__pin">
        <svg className="shore__thread" aria-hidden="true" preserveAspectRatio="none"><path /></svg>
        <div ref={rail} className="shore__rail" onFocus={follow}>
          <div className="shore__open"><Surface className="t-1">{n === 1 ? 'One house with a sea of its own' : `${cap(word(n))} houses, each with a sea of its own`}</Surface><p className="t-lead">Stay with a villa for a moment and its evening comes in.</p></div>
          {villas.map((v, i) => <div key={v.slug} className="shore__card" data-shape={SHAPES[i % 9]}><VillaCard villa={v} sizes={SIZE[SHAPES[i % 9]]} /></div>)}
          <div className="shore__close"><p className="t-2">Know what you need?</p><p className="t-lead">Sort them by view, bedrooms and budget.</p><TideButton href="/villas">Compare the villas</TideButton></div>
        </div>
      </div>
    </section>
  );
}
