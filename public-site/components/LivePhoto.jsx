'use client';
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { getImageProps } from 'next/image';
import { calm, canHover, whenStill } from '@/lib/motion';
import { TALL, crop, photo } from '@/lib/photos';
import { clamp } from '@/lib/day';

// Photographs whose water moves. Plain pictures show first and stay if WebGL is missing; the canvas takes over once it is ready.
// `shots` are picture names or a villa's own pictures, or { wide, tall } where a phone gets its own crop. `set(1.5)` is half-way between the second and third.
export default function LivePhoto({ ref, shots, start = 0, alt = '', preload, lazy, className = '', zoom = 1 }) {
  const box = useRef(null), canvas = useRef(null), water = useRef(null), goal = useRef({ to: start, how: {} }), tints = useRef([]);
  const [live, setLive] = useState(false), [rest, setRest] = useState(false);
  const list = useMemo(() => shots.map((s) => { const find = (x) => (typeof x === 'string' ? photo(x) : x), wide = find(s.wide ?? s), tall = s.tall ? find(s.tall) : null, take = (p) => getImageProps({ src: p.src, alt: '', width: p.w, height: p.h, sizes: '100vw', quality: 85 }).props; return { wide, tall, img: take(wide), tallImg: tall && take(tall) }; }), [shots]);

  useImperativeHandle(ref, () => ({
    set(to, how = {}) {
      goal.current = { to, how }; if (water.current) { water.current.set(to, how); return; }
      box.current?.querySelectorAll('.live__pic').forEach((n, i) => { n.style.clipPath = `inset(${(1 - clamp(to - i + 1)) * 100}% 0 0)`; }); // no WebGL: a plain wipe
    },
    tint(i, gain, lift) { tints.current[i] = [gain, lift]; water.current?.tint(i, gain, lift); },
    arrive() { water.current?.arrive(); },
  }), []);

  useEffect(() => {
    let off = false, stopImages = [], io; const zone = box.current.closest('[data-water]') ?? box.current, quiet = calm(), tall = window.matchMedia(TALL);
    const begin = () => import('@/lib/water/engine').then(({ createWater }) => {
      if (off) return;
      const w = createWater(canvas.current, { at: goal.current.to, zoom, onReady: () => { if (!off) { setLive(true); setRest(true); } }, onFail: () => { if (off) return; water.current = null; setLive(false); setRest(true); } });
      if (!w) return; water.current = w; w.set(goal.current.to, { ...goal.current.how, jump: true }); tints.current.forEach((t, i) => t && w.tint(i, ...t));
      if (quiet) w.sleep();
      const watch = (n) => { // reuse whichever file the browser chose for the plain picture
        if (n.dataset.seen) return; n.dataset.seen = '1'; const i = +n.dataset.i;
        const put = () => { const s = list[i], t = tall.matches; const p = (t && s.tall) || s.wide; if (n.currentSrc) w.put(i, n.currentSrc, p.wet, { w: p.w, h: p.h, far: p.far, power: p.power, focus: p.focus ? p.focus[t ? 1 : 0] : [0.5, 0.5] }).catch(() => {}); };
        const soon = () => { if (i === start && !lazy) put(); else stopImages.push(whenStill(put, lazy ? 8000 : 900)); };
        if (n.complete && n.naturalWidth) soon(); n.addEventListener('load', soon); stopImages.push(() => { n.removeEventListener('load', soon); delete n.dataset.seen; });
      };
      const all = () => box.current?.querySelectorAll('img').forEach(watch); all();
      const mo = new MutationObserver(all); mo.observe(box.current, { childList: true, subtree: true }); stopImages.push(() => mo.disconnect());
      const turn = () => box.current?.querySelectorAll('img').forEach((n) => { if (n.complete) n.dispatchEvent(new Event('load')); }); tall.addEventListener('change', turn); stopImages.push(() => tall.removeEventListener('change', turn));
    });
    // The short wait lets the first picture paint before any of this work starts
    const id = setTimeout(() => { if (!lazy) begin(); else { io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); stopImages.push(whenStill(begin, 8000)); } }, { rootMargin: '120%' }); io.observe(box.current); } }, 40);

    // Ripples follow the pointer across the water; a tap makes a larger one
    let px = 0, py = 0, when = 0; const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const move = (e) => { const [x, y] = at(e); water.current?.look(x * 2 - 1, y * 2 - 1); if (e.timeStamp - when < 120 || Math.hypot(e.clientX - px, e.clientY - py) < 46) return; px = e.clientX; py = e.clientY; when = e.timeStamp; water.current?.touch(x, y, 0.55); };
    const down = (e) => water.current?.touch(...at(e), 1.3);
    if (!quiet) { if (canHover()) zone.addEventListener('pointermove', move, { passive: true }); zone.addEventListener('pointerdown', down, { passive: true }); }
    return () => { off = true; clearTimeout(id); io?.disconnect(); stopImages.forEach((f) => f()); zone.removeEventListener('pointermove', move); zone.removeEventListener('pointerdown', down); water.current?.destroy(); water.current = null; };
  }, [list, lazy, zoom, start]);

  return (
    <div ref={box} className={`live ${className}`} data-live={live || undefined}>
      {list.map((s, i) => (i === start || rest) && (
        <picture key={`${i}${s.wide.src}`} className="live__pic" style={{ ...crop(s.wide), '--zoom': zoom, ...(i > start ? { clipPath: 'inset(100% 0 0)' } : null) }}>
          {s.tallImg && <source media={TALL} srcSet={s.tallImg.srcSet} sizes="100vw" />}
          <img {...s.img} alt={i === start ? alt : ''} data-i={i} loading={i === start && lazy ? 'lazy' : 'eager'} fetchPriority={i === start && preload ? 'high' : 'low'} decoding="async" />
        </picture>
      ))}
      {preload && [[list[start].img, list[start].tallImg ? `not all and ${TALL}` : undefined], [list[start].tallImg, TALL]].map(([p, media]) => p && <link key={p.src} rel="preload" as="image" imageSrcSet={p.srcSet} imageSizes="100vw" media={media} fetchPriority="high" />)}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
