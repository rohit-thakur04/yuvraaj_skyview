'use client';
import { useId, useImperativeHandle, useRef } from 'react';
import { LAST, clockText, nameAt } from '@/lib/day';

// The sun's day, drawn as the brand wave crossing the horizon. It rises on the left, sets on the right.
const W = 300, X0 = 12, SPAN = W - 24, SEA = 78, XS = [0.03, 0.3, 0.5, 0.62, 0.72, 0.96];
const between = (v, from, to) => { let i = 0; while (i < from.length - 2 && v > from[i + 1]) i++; const k = Math.min(1, Math.max(0, (v - from[i]) / (from[i + 1] - from[i]))); return to[i] + (to[i + 1] - to[i]) * k; };
const IDX = XS.map((_, i) => i);
const xAt = (t) => between(t, IDX, XS);
export const timeAt = (x) => between(x, XS, IDX);
const yAt = (x) => { const c = Math.cos((x - 0.3) / 0.32 * Math.PI / 2); return SEA - c * (c > 0 ? 60 : 34); };
const LINE = 'M' + Array.from({ length: 61 }, (_, i) => `${(X0 + i / 60 * SPAN).toFixed(1)} ${yAt(i / 60).toFixed(1)}`).join('L');

export default function SunPath({ ref, time, onChange, label = 'Time of day' }) {
  const id = useId(), clip = useRef(null), sun = useRef(null), refl = useRef(null), clock = useRef(null), name = useRef(null), input = useRef(null);
  const start = xAt(time);

  const set = (t, fromInput) => {
    const x = xAt(t), px = X0 + x * SPAN, py = yAt(x), up = Math.min(1, Math.max(0, (SEA - py + 14) / 28)), night = Math.min(1, Math.max(0, t - 4));
    clip.current.setAttribute('width', px); sun.current.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
    sun.current.style.setProperty('--night', night.toFixed(3)); refl.current.setAttribute('transform', `translate(${px.toFixed(2)} 0)`); refl.current.style.opacity = up.toFixed(3);
    const text = clockText(t), say = nameAt(t);
    if (clock.current.textContent !== text) clock.current.textContent = text;
    if (name.current.textContent !== say) name.current.textContent = say;
    if (input.current) { if (!fromInput) input.current.value = Math.round(x * 1000); input.current.setAttribute('aria-valuetext', `${text}, ${say}`); }
  };
  useImperativeHandle(ref, () => ({ set }));

  return (
    <div className={`sunpath ${onChange ? 'is-live' : ''}`} aria-hidden={onChange ? undefined : true}>
      <p className="sunpath__time"><span ref={clock} className="t-3">{clockText(time)}</span><span ref={name} className="t-small">{nameAt(time)}</span></p>
      <div className="sunpath__dial">
        <svg viewBox={`0 0 ${W} 124`} aria-hidden="true">
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFDDA8" /><stop offset="1" stopColor="#D08F4B" /></linearGradient>
            <clipPath id={`${id}c`}><rect ref={clip} x="0" y="0" width={X0 + start * SPAN} height="124" /></clipPath>
          </defs>
          <path className="sunpath__track" d={LINE} />
          <path className="sunpath__done" d={LINE} clipPath={`url(#${id}c)`} />
          <ellipse className="sunpath__sea" cx={W / 2} cy={SEA} rx={W / 2} ry="1.1" />
          <g ref={refl} transform={`translate(${X0 + start * SPAN} 0)`} className="sunpath__refl"><ellipse cx="0" cy={SEA + 9} rx="24" ry="1.3" /><ellipse cx="0" cy={SEA + 17} rx="11" ry="1.2" /></g>
          <g ref={sun} className="sunpath__sun" transform={`translate(${X0 + start * SPAN} ${yAt(start)})`}><circle r="19" className="sunpath__halo" /><circle r="9.5" fill={`url(#${id}g)`} /><circle r="9.5" className="sunpath__moon" /></g>
        </svg>
        {onChange && <input ref={input} type="range" min={XS[0] * 1000} max={XS[LAST] * 1000} step="2" defaultValue={Math.round(start * 1000)} aria-label={label} aria-valuetext={`${clockText(time)}, ${nameAt(time)}`} onChange={(e) => { const t = timeAt(e.target.value / 1000); set(t, true); onChange(t); }} />}
      </div>
    </div>
  );
}
