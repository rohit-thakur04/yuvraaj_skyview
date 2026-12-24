'use client';
import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, SplitText, calm, covered, whenOpened } from '@/lib/motion';
import { T, along } from '@/lib/day';
import { SunButton, TideButton } from '../Buttons';
import LivePhoto from '../LivePhoto';
import SeaSound from '../SeaSound';
import SunPath from '../SunPath';
import { useVillas } from '../Villas';
import { allVillas, cap as big, join, word } from '@/lib/words';

// One day in four photographs. Scrolling brings the tide in, and each tide leaves a later hour behind it.
const SHOTS = [{ wide: 'hero/1', tall: 'hero/1-tall' }, 'hero/2', 'hero/3', 'hero/4'];
const TONES = ['light', 'light', 'light', 'dark']; // what the header needs over each of them
const MOMENTS = [
  null, // counts the villas, see below
  { title: 'Swim until the light turns', text: 'By late afternoon the stone has cooled and the breeze comes in from the sea.' },
  { title: 'Watch the whole sea turn gold', text: 'Every villa opens towards the water, so the evening comes to you.' },
  { title: 'No rush, and no more chaos', text: 'Only the lamps on the terrace and the sound of the waves.' },
];
// scroll position -> which picture, and what the clock says
const PICTURE = [[0, 0], [0.08, 0], [0.25, 1], [0.37, 1], [0.54, 2], [0.66, 2], [0.83, 3], [1, 3]];
const CLOCK = [[0, T.day], [0.08, T.day], [0.25, T.golden], [0.37, T.golden + 0.1], [0.54, T.sunset], [0.66, T.sunset + 0.15], [0.83, T.night], [1, T.night]];

const SPOT = { ocean: 'on the beach', sun: 'in the palm grove', sky: 'up on the ridge' };
function first(villas) {
  const n = villas.length, spots = Object.keys(SPOT).map((k) => [villas.filter((v) => v.collection === k).length, SPOT[k]]).filter(([c]) => c), lone = spots[0]?.[0] === 1;
  return { title: n === 1 ? 'A royal villa on the Konkan coast' : `${big(word(n || 0)).replace(/^No$/, 'New')} royal villas on the Konkan coast`, text: spots.length ? `At Rajapur in Maharashtra. ${big(join(spots.map(([c, s], i) => `${word(c)} ${i ? '' : lone ? 'stands ' : 'stand '}${s}`)))}.` : 'At Rajapur in Maharashtra.' };
}

export default function DayHero() {
  const { villas } = useVillas(), root = useRef(null), water = useRef(null), sun = useRef(null);

  useGSAP((ctx, safe) => {
    const el = root.current, caps = gsap.utils.toArray('.day__cap');
    let on = true, stop = () => {}; const cover = covered();
    if (calm()) return;
    let tone = TONES[0];
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => {
      const at = along(PICTURE, s.progress); water.current?.set(at, { drift: s.progress * 3.6 }); sun.current?.set(along(CLOCK, s.progress));
      const n = TONES[Math.floor(at + 0.09)]; if (n !== tone) { tone = n; el.dataset.tone = n; }
    } });
    if (cover) gsap.set('.day__first, .day__cta > *, .day__side', { autoAlpha: 0 });
    document.fonts.ready.then(safe(() => {
      if (!on) return;
      const split = caps.map((c) => SplitText.create(c.querySelector('.day__title'), { type: 'words,chars', mask: 'words', wordsClass: 'sw', charsClass: 'sc' }));
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      const leave = (i, at) => tl.to(caps[i], { yPercent: i ? -16 : -10, autoAlpha: 0, duration: 0.05 }, at);
      const enter = (i, at) => tl.set(caps[i], { autoAlpha: 1 }, at)
        .fromTo(split[i].chars, { yPercent: 118 }, { yPercent: 0, duration: 0.05, ease: 'power2.out', stagger: { amount: 0.045 } }, at)
        .fromTo(caps[i].querySelector('.day__text'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.05 }, at + 0.03);
      leave(0, 0.12); enter(1, 0.19); leave(1, 0.37); enter(2, 0.47); leave(2, 0.66); enter(3, 0.76); tl.set({}, {}, 1);

      if (!cover) return;
      stop = whenOpened(safe(() => {
        water.current?.arrive(); gsap.set('.day__first', { autoAlpha: 1 });
        gsap.timeline({ delay: cover === 'tide' ? 0.35 : 0 })
          .from(split[0].chars, { yPercent: 118, rotate: 4, duration: 1.2, stagger: { amount: 0.6 } }, 0)
          .from('.day__first .day__text', { autoAlpha: 0, y: 26, duration: 0.95 }, 0.5)
          .fromTo('.day__cta > *, .day__side', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.09, clearProps: 'transform' }, 0.6);
      }));
    }));
    return () => { on = false; stop(); };
  }, { scope: root });

  const cap = (m, i) => (
    <div key={i} className={`day__cap ${i ? '' : 'day__first on-light'}`}>
      {i ? <h2 className="day__title t-hero">{m.title}</h2> : <h1 className="day__title t-hero">{m.title}</h1>}
      <p className="day__text t-lead">{m.text}</p>
    </div>
  );
  return (
    <section ref={root} className="day on-dark" data-tone={TONES[0]} data-water aria-label="A day at SeaSky">
      <div className="day__pin">
        <LivePhoto ref={water} shots={SHOTS} zoom={1.068} preload alt="Someone resting at the edge of a pool, looking past a palm tree to a calm, bright sea" />
        <div className="day__shade" aria-hidden="true" />
        {cap(first(villas), 0)}
        <div className="day__in wrap">
          <div className="day__caps">{MOMENTS.slice(1).map((m, i) => cap(m, i + 1))}</div>
          <div className="day__cta"><SunButton href="/villas">{`See ${allVillas(villas.length)}`}</SunButton><TideButton href="/visit">Arrange a visit</TideButton></div>
          <div className="day__side"><SeaSound /><SunPath ref={sun} time={T.day} /></div>
        </div>
      </div>
    </section>
  );
}
