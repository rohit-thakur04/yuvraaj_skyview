'use client';
import { useRef } from 'react';
import { gsap, useGSAP, calm } from '@/lib/motion';

// The fine gold lines from the back of the brochure: a shoreline repeated until it becomes a hill.
const line = (n) => {
  const p = []; for (let i = 0; i <= 48; i++) { const x = i / 48, lift = Math.exp(-(((x - 0.62) / 0.24) ** 2)) * (1 - n * 0.075) * 250 + Math.exp(-(((x - 0.12) / 0.13) ** 2)) * (1 - n * 0.1) * 26; p.push([x * 1440, 400 - n * 4 - lift + Math.sin(x * 7 + n * 0.55) * (9 + n * 2.2) + Math.sin(x * 17 + n) * 3 + n * 17]); }
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; return d;
};
const LINES = Array.from({ length: 11 }, (_, n) => line(n));

export default function Contours({ className = '' }) {
  const el = useRef(null);
  useGSAP(() => { if (!calm()) gsap.fromTo('path', { strokeDashoffset: 100 }, { strokeDashoffset: 0, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: el.current, start: 'top 92%', end: 'bottom 70%', scrub: 1 } }); }, { scope: el });
  return <svg ref={el} className={`contours ${className}`} viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden="true">{LINES.map((d, i) => <path key={i} d={d} pathLength="100" strokeDasharray="100" />)}</svg>;
}
