'use client';
import { useEffect, useId, useRef } from 'react';

// One choice out of a few. The marker slides to it like a float on water. `tabs` turns the group into tabs for a panel.
export function Seg({ label, options, value, onChange, tabs, className = '' }) {
  const el = useRef(null);
  useEffect(() => {
    const n = el.current, place = () => { const on = n.querySelector('[data-on]'); if (!on) return; n.style.setProperty('--x', `${on.offsetLeft}px`); n.style.setProperty('--w', `${on.offsetWidth}px`); };
    place(); const ro = new ResizeObserver(place); ro.observe(n); const id = requestAnimationFrame(() => { n.dataset.ready = '1'; });
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, [value]);
  const keys = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!tabs || !step) return; e.preventDefault();
    const i = options.findIndex(([v]) => v === value), next = (i + step + options.length) % options.length; onChange(options[next][0]); el.current.querySelectorAll('button')[next].focus();
  };
  return (
    <div ref={el} className={`seg ${className}`} role={tabs ? 'tablist' : 'group'} aria-label={label} onKeyDown={keys}>
      <span className="seg__float" aria-hidden="true" />
      {options.map(([v, text]) => {
        const on = v === value, say = tabs ? { role: 'tab', id: `${tabs}-tab-${v}`, 'aria-controls': tabs, 'aria-selected': on, tabIndex: on ? 0 : -1 } : { 'aria-pressed': on };
        return <button key={v} type="button" className="seg__opt" data-on={on || undefined} onClick={() => onChange(v)} {...say}>{text}</button>;
      })}
    </div>
  );
}

// A slider whose line is the brand wave and whose handle is the sun
export function WaveRange({ label, say, min, max, step, value, onChange }) {
  const id = useId();
  return (
    <div className="wrange" style={{ '--at': (value - min) / (max - min) }}>
      <label htmlFor={id} className="field__label">{label}</label>
      <span className="wrange__line"><input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={say} onChange={(e) => onChange(+e.target.value)} /></span>
      <span className="wrange__say num" aria-hidden="true">{say}</span>
    </div>
  );
}

// A switch: the sun is below the horizon when it is off and up when it is on
export function SunSwitch({ children, on, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="sunswitch" onClick={() => onChange(!on)}>
      <span className="sunswitch__sky" aria-hidden="true"><i /></span><span>{children}</span>
    </button>
  );
}

export function Pick({ label, options, ...rest }) {
  const id = useId();
  return (
    <div className="pick">
      <label htmlFor={id} className="field__label">{label}</label>
      <span className="pick__box"><select id={id} {...rest}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></span>
    </div>
  );
}
