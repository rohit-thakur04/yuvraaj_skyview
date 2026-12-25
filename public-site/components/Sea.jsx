'use client';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import Image from 'next/image';
import { calm, canHover, whenStill } from '@/lib/motion';
import { photo } from '@/lib/photos';

// The brand book's sea, cut free of its sky so that something can set behind it. The picture stays if WebGL is missing.
export default function Sea({ ref, className = '' }) {
  const box = useRef(null), canvas = useRef(null), water = useRef(null), light = useRef(0), [live, setLive] = useState(false), p = photo('brand/sea');
  useImperativeHandle(ref, () => ({ glow(v) { light.current = v; water.current?.glow(v); } }), []);
  useEffect(() => {
    let off = false, io, stop = () => {}; const quiet = calm(), at = (e) => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const id = setTimeout(() => {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        stop = whenStill(() => import('@/lib/water/engine').then(({ createWater }) => {
          if (off) return; const w = createWater(canvas.current, { sea: true, zoom: 1.03, onReady: () => !off && setLive(true), onFail: () => { if (!off) { water.current = null; setLive(false); } } }); if (!w) return;
          water.current = w; w.glow(quiet ? 0.7 : light.current); w.put(0, p.src, null, { w: p.w, h: p.h, far: -0.16, power: 1.15, focus: [0.5, 0] }).catch(() => {}); if (quiet) w.sleep();
        }), 8000);
      }, { rootMargin: '160%' }); io.observe(box.current);
    }, 60);
    let when = 0; const move = (e) => { if (e.timeStamp - when < 130) return; when = e.timeStamp; water.current?.touch(...at(e), 0.6); }, down = (e) => water.current?.touch(...at(e), 1.4), n = box.current;
    if (!quiet) { if (canHover()) n.addEventListener('pointermove', move, { passive: true }); n.addEventListener('pointerdown', down, { passive: true }); }
    return () => { off = true; clearTimeout(id); stop(); io?.disconnect(); n.removeEventListener('pointermove', move); n.removeEventListener('pointerdown', down); water.current?.destroy(); water.current = null; };
  }, [p.src, p.w, p.h]);
  return (
    <div ref={box} className={`sea ${className}`} data-live={live || undefined}>
      <Image src={p.src} alt="" fill sizes="100vw" quality={85} /><canvas ref={canvas} />
    </div>
  );
}
