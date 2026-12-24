'use client';
import { useMemo, useRef } from 'react';
import { gsap, useGSAP, SplitText, calm, covered, whenOpened } from '@/lib/motion';
import { T, along, clamp } from '@/lib/day';
import { TALL } from '@/lib/photos';
import LivePhoto from '../LivePhoto';
import SaveButton from '../SaveButton';
import SunPath from '../SunPath';

// Two photographs make the whole day: the first runs from dawn to late afternoon, then the tide brings the second for sunset and night.
const TURN = [[T.golden - 0.1, 0], [T.sunset - 0.15, 1]];
// What the light does to each picture on the way: [time, red, green, blue, lift of the shadows in the same order]
const DAY = [[0, 0.84, 0.77, 0.86, 0.06, 0.025, 0.05], [0.55, 0.98, 0.92, 0.92, 0.02, 0.008, 0.012], [1, 1, 1, 1, 0, 0, 0], [2, 1.08, 0.965, 0.8, 0.015, 0, 0]];
const EVE = [[3, 1, 1, 1, 0, 0, 0], [4, 0.66, 0.74, 0.98, 0, 0.006, 0.02], [5, 0.38, 0.47, 0.76, 0, 0.008, 0.03]];
const light = (rows, t, keep = 1) => { const v = (k) => along(rows.map((r) => [r[0], r[k]]), t); return [[1, 2, 3].map((k) => 1 + (v(k) - 1) * keep), [4, 5, 6].map((k) => v(k) * keep)]; };
const glow = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return r * 0.3 + g * 0.6 + b * 0.1; };

export default function VillaHero({ villa: v }) {
  const root = useRef(null), water = useRef(null), sun = useRef(null), drag = useRef(false);
  const { day, evening: eve } = v, shots = useMemo(() => [day, eve], [day, eve]);
  const soft = 0.3 + 0.7 * clamp((glow(eve.tint) - 0.27) / 0.3); // evenings that are dark already get less of the night

  const show = (t) => {
    const w = water.current, at = along(TURN, t); if (!w) return;
    w.set(at); w.tint(0, ...light(DAY, t)); w.tint(1, ...light(EVE, t, soft));
    const tall = window.matchMedia(TALL).matches ? 1 : 0; root.current.dataset.tone = at > 0.93 ? (t > 3.6 ? 'dark' : eve.tone[tall]) : day.tone[tall];
  };

  // You arrive as the sun comes up. That also shows what the dial is for.
  useGSAP((ctx, safe) => {
    const cover = covered(); if (calm()) return;
    const now = { t: 0.12 }, tell = () => { if (drag.current) return; sun.current?.set(now.t); show(now.t); };
    tell(); let stop = () => {}, on = true; const hide = cover ? gsap.set('.vhero__in > *', { autoAlpha: 0 }) : null;
    document.fonts.ready.then(safe(() => {
      if (!on) return;
      stop = whenOpened(safe(() => {
        const name = root.current.querySelector('.vhero__name'), wait = cover === 'tide' ? 0.35 : 0; hide?.revert();
        gsap.to(now, { t: 1, duration: 3.4, ease: 'power2.inOut', delay: wait + 0.4, onUpdate: tell });
        if (!cover) return;
        water.current?.arrive(); const s = SplitText.create(name, { type: 'chars', mask: 'chars', charsClass: 'sc' });
        gsap.timeline({ delay: wait }).from(s.chars, { yPercent: 118, rotate: 4, duration: 1.2, stagger: 0.05, onComplete: () => s.revert() }, 0)
          .fromTo('.vhero__more, .vhero__side', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.1, clearProps: 'transform' }, 0.45);
      }));
    }));
    return () => { on = false; stop(); };
  }, { scope: root });

  return (
    <section ref={root} className="vhero on-dark" data-tone={day.tone[0]} data-water aria-label={v.name}>
      <LivePhoto ref={water} shots={shots} preload alt={`${v.name}: ${day.caption}`} zoom={1.05} />
      <div className="vhero__shade" aria-hidden="true" />
      <div className="vhero__in wrap">
        <div className="vhero__text">
          <h1 className="vhero__name">{v.name}</h1>
          <p className="vhero__more"><span className="t-mr" lang="mr">{v.marathi}</span><span>{v.meaning}</span></p>
        </div>
        <div className="vhero__side">
          <SaveButton slug={v.slug} name={v.name} />
          <div className="vhero__dial" onPointerDown={() => { drag.current = true; root.current.dataset.used = '1'; }} onKeyDown={() => { drag.current = true; root.current.dataset.used = '1'; }}>
            <SunPath ref={sun} time={T.day} onChange={show} label={`Time of day at ${v.name}`} />
            <p className="vhero__hint t-small">Drag the sun to change the hour</p>
          </div>
        </div>
      </div>
    </section>
  );
}
