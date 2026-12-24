'use client';
import { useEffect, useRef, useState } from 'react';
import { RingButton } from './Buttons';

// Surf made from filtered noise, so there is no audio file to download. Only ever starts when asked to.
function makeSurf() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), out = ctx.createGain(), len = ctx.sampleRate * 6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let b = 0; for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.2; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[len - 4000 + i] * (1 - i / 4000); }
  out.gain.value = 0; out.connect(ctx.destination);
  [[420, 0.55, 0.085, 0], [900, 0.32, 0.061, 2.1], [2600, 0.1, 0.113, 4]].forEach(([freq, level, rate, phase]) => { // three swells that never quite line up
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    src.buffer = buf; src.loop = true; src.loopEnd = (len - 4000) / ctx.sampleRate; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = level; lfo.frequency.value = rate; depth.gain.value = level * 0.75;
    lfo.connect(depth).connect(g.gain); src.connect(f).connect(g).connect(out); src.start(0, phase); lfo.start(ctx.currentTime + phase / 10);
  });
  return { on: () => { ctx.resume(); out.gain.setTargetAtTime(0.5, ctx.currentTime, 0.9); }, off: () => { out.gain.setTargetAtTime(0, ctx.currentTime, 0.35); }, end: () => ctx.close() };
}

export default function SeaSound() {
  const surf = useRef(null), [on, setOn] = useState(false);
  useEffect(() => () => surf.current?.end(), []);
  const flip = () => { surf.current ??= makeSurf(); on ? surf.current.off() : surf.current.on(); setOn(!on); };
  return (
    <span className="sound" data-on={on || undefined}>
      <RingButton icon={on ? 'sound' : 'silent'} dir="right" label="Sound of the sea" aria-pressed={on} onClick={flip} />
      <span className="t-small" aria-hidden="true">{on ? 'Sea sound on' : 'Hear the sea'}</span>
    </span>
  );
}
