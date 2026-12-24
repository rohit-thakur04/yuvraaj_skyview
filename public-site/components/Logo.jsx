import { useId } from 'react';
import { MARK, OVAL_1, OVAL_2, OVAL_3, RING, ROYAL_BEACH_VILLA, SEASKY, WAVE, WAVE_LINE } from '@/lib/brand';

const Gold = ({ id }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-140" y1="-90" x2="110" y2="110">
    <stop stopColor="#FFC285" /><stop offset="1" stopColor="#9A774F" />
  </linearGradient>
);

// The mark in three moving parts. `lit` picks out one of them: 'sky' is the wave, 'sun' the ring, 'ocean' the ovals.
// `hit` adds invisible, finger-sized areas over the parts for places where the logo can be pointed at.
export function Mark({ className = '', lit = 'all', title, hit }) {
  const id = useId();
  return (
    <svg className={`mark ${className}`} data-lit={lit} viewBox="-156 -104 312 230" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <Gold id={`${id}g`} />
        <mask id={`${id}r`} maskUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220">
          <circle className="mark__draw mark__draw--ring" r="93" fill="none" stroke="#fff" strokeWidth="18" pathLength="100" transform="rotate(176)" />
        </mask>
        <mask id={`${id}w`} maskUnits="userSpaceOnUse" x="-170" y="-60" width="260" height="120">
          <path className="mark__draw mark__draw--wave" d={WAVE_LINE} fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" pathLength="100" />
        </mask>
      </defs>
      <g fill={`url(#${id}g)`}>
        <g className="mark__sun" mask={`url(#${id}r)`}><path d={RING} /></g>
        <g className="mark__ocean"><path d={OVAL_1} /><path d={OVAL_2} /><path d={OVAL_3} /></g>
        <g className="mark__sky" mask={`url(#${id}w)`}><path d={WAVE} /></g>
      </g>
      {hit && <g className="mark__hit"><circle data-part="sun" r="98" /><rect data-part="ocean" x="-148" y="62" width="296" height="62" /><path data-part="sky" d={WAVE_LINE} strokeWidth="44" strokeLinecap="round" /></g>}
    </svg>
  );
}

// Flat, exact artwork for the header, footer and anywhere the logo stands as the logo.
export function Lockup({ className = '' }) {
  const id = useId();
  return (
    <svg className={`lockup ${className}`} viewBox="-155 -102 755 226" role="img" aria-label="SeaSky Royal Beach Villa">
      <defs><Gold id={id} /></defs>
      <g fill={`url(#${id})`}>
        <g className="lockup__sun"><path d={MARK} /></g>
        <path className="lockup__o2" d={OVAL_2} /><path className="lockup__o3" d={OVAL_3} />
        <path className="lockup__wave" d={WAVE} />
      </g>
      <g fill="currentColor">
        {SEASKY.map((d, i) => <path key={i} className="lockup__l" style={{ '--i': i }} d={d} />)}
        <path className="lockup__sub" d={ROYAL_BEACH_VILLA} />
      </g>
    </svg>
  );
}

export function Wordmark({ className = '' }) {
  return <svg className={className} viewBox="190 -38 410 46" aria-hidden="true"><g fill="currentColor">{SEASKY.map((d, i) => <path key={i} d={d} />)}</g></svg>;
}

// The brand's small wave, drawn as a line. Used where the brand book closes a heading with it.
export function Wave({ className = '' }) {
  const id = useId();
  return (
    <svg className={`wave ${className}`} viewBox="-156 -34 212 66" aria-hidden="true">
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-150" y1="0" x2="50" y2="0"><stop stopColor="#FFC285" /><stop offset="1" stopColor="#9A774F" /></linearGradient></defs>
      <path d={WAVE_LINE} fill="none" stroke={`url(#${id})`} strokeWidth="11" strokeLinecap="round" pathLength="100" />
    </svg>
  );
}
