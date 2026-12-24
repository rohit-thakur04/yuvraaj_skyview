'use client';
import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { gsap, useGSAP, calm } from '@/lib/motion';
import { Icon, RingButton } from '../Buttons';
import Sheet from '../Sheet';

// The viewer opens out of the picture that was pressed, like the circle in the logo
const open = (tl, d) => { const [x, y] = d.dataset.from.split(','); tl.fromTo(d, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))}px at ${x}px ${y}px)`, duration: 1.05, ease: 'sun', clearProps: 'clipPath' }).fromTo(d.querySelectorAll('.viewer__bar > *'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.55); };
const shut = (tl, d) => { const [x, y] = d.dataset.from.split(','); tl.fromTo(d, { clipPath: `circle(${Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.6, ease: 'sun', clearProps: 'clipPath' }); };

export default function Gallery({ villa: v }) {
  const root = useRef(null), sheet = useRef(null), track = useRef(null), [at, setAt] = useState(0), [used, setUsed] = useState(false);
  const all = v.photos.map((p, i) => ({ i, file: p.id, text: p.caption || v.name, p, shape: p.w / p.h }));
  // day and evening are already at the top of the page, so the wall holds the rest: two side by side, and the widest on its own when there are three
  const rest = all.filter((s) => s.p !== v.day && s.p !== v.evening), rows = []; for (let i = 0; i < rest.length; i += 3) { const set = rest.slice(i, i + 3), wide = set.length > 2 ? set.toSorted((a, b) => b.shape - a.shape)[0] : null; rows.push(...[set.filter((s) => s !== wide), wide ? [wide] : []].filter((r) => r.length)); };

  useGSAP(() => {
    if (calm()) return;
    gsap.utils.toArray('.wall__pic').forEach((n) => gsap.fromTo(n.querySelector('img'), { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } }));
  }, { scope: root });

  const jump = useCallback((i, how = 'smooth') => { const t = track.current; t?.scrollTo({ left: t.clientWidth * i, behavior: calm() ? 'auto' : how }); }, []);
  const show = (e, i) => {
    const d = sheet.current.el, r = e.currentTarget.getBoundingClientRect(); d.dataset.from = e.detail ? `${Math.round(e.clientX)},${Math.round(e.clientY)}` : `${Math.round(r.left + r.width / 2)},${Math.round(r.top + r.height / 2)}`;
    setUsed(true); setAt(i); sheet.current.open(); requestAnimationFrame(() => jump(i, 'auto'));
  };
  const step = (k) => jump((at + k + all.length) % all.length);
  const keys = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); step(k); } };

  return (
    <section ref={root} className="wall on-light" data-tone="light" aria-label={`Photographs of ${v.name}`}>
      {rows.map((row, r) => (
        <div key={r} className={`wall__row wrap ${row.length === 1 ? 'is-one' : ''}`}>
          {row.map((s) => (
            <figure key={s.file} className="wall__fig" style={{ '--shape': s.shape }}>
              <button type="button" className="wall__pic" style={{ backgroundColor: s.p.tint }} aria-label={`Open the photograph: ${s.text}`} onClick={(e) => show(e, s.i)} data-glint="">
                <Image src={s.p.src} alt="" fill sizes={row.length === 1 ? '(max-width: 700px) 100vw, 92vw' : '(max-width: 700px) 100vw, 60vw'} quality={85} />
                <span className="wall__sun" aria-hidden="true"><Icon name="expand" /></span>
              </button>
              <figcaption>{s.text}</figcaption>
            </figure>
          ))}
        </div>
      ))}
      <Sheet ref={sheet} className="viewer on-dark" label={`Photographs of ${v.name}`} enter={open} leave={shut}>
        <div className="viewer__in" onKeyDown={keys}>
          <ul ref={track} className="viewer__track" tabIndex={-1} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {all.map((s) => <li key={s.file} aria-hidden={s.i !== at || undefined}>{used && Math.abs(s.i - at) < 2 && <Image src={s.p.src} alt={s.text} width={s.p.w} height={s.p.h} sizes="100vw" quality={85} loading="eager" />}</li>)}
          </ul>
          <div className="viewer__bar">
            <p aria-live="polite"><span className="t-3">{all[at]?.text}</span><span className="t-small num">{at + 1} of {all.length}</span></p>
            <RingButton icon="left" label="Previous photograph" onClick={() => step(-1)} /><RingButton icon="right" label="Next photograph" onClick={() => step(1)} />
          </div>
          <RingButton icon="close" dir="up" label="Close the photographs" className="viewer__close" onClick={() => sheet.current.close()} />
        </div>
      </Sheet>
    </section>
  );
}
